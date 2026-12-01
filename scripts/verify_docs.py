#!/usr/bin/env python3.11
"""Runs the examples in content/docs against a real Mnemosyne server, so the documentation cannot drift from the
product or promise something the server does not do.

Conventions in the Markdown (see CONTRIBUTING-DOCS.md):

  ```sql                 runnable: every statement must succeed
  ```sql error           the LAST statement must fail (earlier ones must succeed)
  ```sql error="text"    ... and the error message must contain `text`
  ```sql no-run          shown but not executed (for a statement that cannot run in a fresh server; say why)
  ```syntax              a grammar template, never executed
  ```result              directly after a sql block: the block's exact output, compared with what the server
                         returned for the block's last statement (`--update-results` rewrites it from the server)

By default every page that has runnable examples gets its own FRESH container of the image under test (no state is
shared between pages, and an example that works only because an earlier page created something fails here exactly as
it would for a reader). `requires: [atlas]` in the page frontmatter loads the Atlas demo dataset (93 tables) first;
it needs the Mnemosyne repository next to this one (or MNEMOSYNE_REPO).

  python3.11 scripts/verify_docs.py                          every page, 4 containers at a time
  python3.11 scripts/verify_docs.py content/docs/concepts    one directory or file
  python3.11 scripts/verify_docs.py -j 8 --image ttsu/mnemo:0.1.0-rc2
  python3.11 scripts/verify_docs.py --url http://127.0.0.1:11800 page.md   use a running server (no isolation)
  python3.11 scripts/verify_docs.py --update-results page.md             fill/refresh ```result blocks
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import re
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "docs"
DEFAULT_IMAGE = "ttsu/mnemo:0.1.0-rc2"
MAX_RESULT_ROWS = 20

FENCE = re.compile(r"^(\s*)(`{3,}|~{3,})\s*([\w+-]*)\s*(.*?)\s*$")


# ───────────────────────── Markdown parsing ─────────────────────────

@dataclass
class Block:
    lang: str
    info: str
    start: int          # 0-based line index of the opening fence
    end: int            # 0-based line index of the closing fence
    body: list[str]
    indent: str = ""

    @property
    def flags(self) -> list[str]:
        return re.findall(r'(?:[^\s"]+|"[^"]*")+', self.info)

    @property
    def runnable(self) -> bool:
        return self.lang == "sql" and "no-run" not in self.flags

    @property
    def expects_error(self) -> tuple[bool, str | None]:
        for flag in self.flags:
            if flag == "error":
                return True, None
            if flag.startswith("error="):
                return True, flag.split("=", 1)[1].strip('"')
        return False, None


def parse_blocks(lines: list[str]) -> list[Block]:
    blocks: list[Block] = []
    i = 0
    while i < len(lines):
        m = FENCE.match(lines[i])
        if not m:
            i += 1
            continue
        indent, fence, lang, info = m.groups()
        j = i + 1
        while j < len(lines):
            close = FENCE.match(lines[j])
            if close and close.group(2)[0] == fence[0] and len(close.group(2)) >= len(fence) and not close.group(3) and not close.group(4):
                break
            j += 1
        body = [ln[len(indent):] if ln.startswith(indent) else ln for ln in lines[i + 1:j]]
        blocks.append(Block(lang=lang.lower(), info=info, start=i, end=j, body=body, indent=indent))
        i = j + 1
    return blocks


def split_frontmatter(text: str) -> tuple[dict, int]:
    """Frontmatter keys this tool needs (`requires`), and the number of lines the frontmatter occupies."""
    if not text.startswith("---"):
        return {}, 0
    lines = text.split("\n")
    for k in range(1, len(lines)):
        if lines[k].strip() == "---":
            data: dict = {}
            for line in lines[1:k]:
                m = re.match(r"requires:\s*\[(.*)\]\s*$", line)
                if m:
                    data["requires"] = [x.strip().strip("\"'") for x in m.group(1).split(",") if x.strip()]
            return data, k + 1
    return {}, 0


def split_statements(sql: str) -> list[str]:
    """Splits on top-level semicolons, honouring '...' strings (with '' escapes), "..." identifiers, -- comments
    and /* */ comments. Comment-only fragments are dropped."""
    statements: list[str] = []
    buf: list[str] = []
    i, n = 0, len(sql)
    while i < n:
        c = sql[i]
        if c == "'":
            j = i + 1
            while j < n:
                if sql[j] == "'" and j + 1 < n and sql[j + 1] == "'":
                    j += 2
                    continue
                if sql[j] == "'":
                    break
                j += 1
            buf.append(sql[i:j + 1])
            i = j + 1
        elif c == '"':
            j = sql.find('"', i + 1)
            j = n - 1 if j == -1 else j
            buf.append(sql[i:j + 1])
            i = j + 1
        elif sql.startswith("--", i):
            j = sql.find("\n", i)
            j = n if j == -1 else j
            buf.append(sql[i:j])
            i = j
        elif sql.startswith("/*", i):
            j = sql.find("*/", i + 2)
            j = n if j == -1 else j + 2
            buf.append(sql[i:j])
            i = j
        elif c == ";":
            statements.append("".join(buf))
            buf = []
            i += 1
        else:
            buf.append(c)
            i += 1
    statements.append("".join(buf))
    out = []
    for s in statements:
        code = re.sub(r"--[^\n]*|/\*.*?\*/", "", s, flags=re.S).strip()
        if code:
            out.append(s.strip())
    return out


# ───────────────────────── server access ─────────────────────────

class Server:
    def __init__(self, base_url: str, timeout: float):
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def query(self, sql: str) -> tuple[bool, dict]:
        """(ok, payload). payload is the server's JSON; for a failure it has an `error` string."""
        request = urllib.request.Request(
            f"{self.base_url}/query?format=JSON", data=sql.encode("utf-8"), method="POST",
            headers={"Content-Type": "text/plain; charset=utf-8"})
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return True, json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as error:
            body = error.read().decode("utf-8", "replace")
            try:
                payload = json.loads(body)
            except ValueError:
                payload = {"error": body.strip() or f"HTTP {error.code}"}
            payload.setdefault("error", f"HTTP {error.code}")
            return False, payload
        except (urllib.error.URLError, TimeoutError, ConnectionError) as error:
            return False, {"error": f"connection problem: {error}"}

    def wait_ready(self, seconds: float = 90.0) -> None:
        deadline = time.time() + seconds
        while time.time() < deadline:
            try:
                with urllib.request.urlopen(f"{self.base_url}/ping", timeout=2) as response:
                    if response.status == 200:
                        return
            except (urllib.error.URLError, ConnectionError, TimeoutError):
                time.sleep(0.25)
        raise RuntimeError(f"server at {self.base_url} did not become ready in {seconds:.0f}s")


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class Container:
    """A throwaway container of the image under test, in --insecure mode, with in-memory state directories."""

    def __init__(self, image: str, timeout: float):
        self.image = image
        self.port = free_port()
        self.name = f"mnemo-docs-verify-{os.getpid()}-{self.port}"
        self.server = Server(f"http://127.0.0.1:{self.port}", timeout)

    def __enter__(self) -> Server:
        command = [
            "docker", "run", "-d", "--rm", "--name", self.name, "-p", f"127.0.0.1:{self.port}:1143",
            "--tmpfs", "/app/data:rw,mode=1777", "--tmpfs", "/app/mnemo_catalog:rw,mode=1777",
            "--tmpfs", "/app/mnemo_models:rw,mode=1777", self.image, "--insecure",
        ]
        result = subprocess.run(command, capture_output=True, text=True)
        if result.returncode != 0:
            raise RuntimeError(f"docker run failed: {result.stderr.strip()}")
        self.server.wait_ready()
        return self.server

    def __exit__(self, *exc) -> None:
        subprocess.run(["docker", "rm", "-f", self.name], capture_output=True)


def load_fixture(name: str, server: Server) -> None:
    if name != "atlas":
        raise RuntimeError(f"unknown fixture `{name}` in `requires` (known: atlas)")
    repo = Path(os.environ.get("MNEMOSYNE_REPO", ROOT.parent / "Mnemosyne"))
    loader = repo / "tests" / "production" / "load_atlas.py"
    if not loader.exists():
        raise RuntimeError(f"fixture `atlas` needs {loader} (set MNEMOSYNE_REPO to the Mnemosyne checkout)")
    env = dict(os.environ, MNEMO_LOAD_PASSWORD="admin")
    result = subprocess.run([sys.executable, str(loader), "--url", server.base_url, "--tier", "XS"],
                            capture_output=True, text=True, env=env)
    if result.returncode != 0:
        raise RuntimeError(f"loading the atlas fixture failed: {(result.stdout + result.stderr).strip()[-400:]}")


# ───────────────────────── result formatting ─────────────────────────

def cell(value) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (dict, list)):
        return json.dumps(value, separators=(",", ":"))
    return str(value).replace("\n", "\\n")


def format_table(payload: dict) -> str:
    columns = [str(c) for c in payload.get("columns", [])]
    data = payload.get("data", [])
    shown = data[:MAX_RESULT_ROWS]
    rows = [[cell(v) for v in row] for row in shown]
    widths = [max([len(columns[i])] + [len(r[i]) for r in rows if i < len(r)]) for i in range(len(columns))]
    lines = ["  ".join(columns[i].ljust(widths[i]) for i in range(len(columns))).rstrip(),
             "  ".join("-" * widths[i] for i in range(len(columns))).rstrip()]
    for r in rows:
        lines.append("  ".join(r[i].ljust(widths[i]) if i < len(r) else "" for i in range(len(columns))).rstrip())
    total = payload.get("rows", len(data))
    lines.append(f"({total} row{'s' if total != 1 else ''}{f', first {MAX_RESULT_ROWS} shown' if len(data) > MAX_RESULT_ROWS else ''})")
    return "\n".join(lines)


def format_error(payload: dict) -> str:
    return "Error: " + " ".join(str(payload.get("error", "")).split())


# ───────────────────────── verification ─────────────────────────

@dataclass
class PageReport:
    path: Path
    statements: int = 0
    blocks: int = 0
    failures: list[str] = field(default_factory=list)
    updated: bool = False
    skipped: str = ""


def rel(path: Path) -> str:
    try:
        return str(path.relative_to(ROOT)).replace("\\", "/")
    except ValueError:
        return str(path)


def verify_page(path: Path, server: Server, report: PageReport, update_results: bool, text: str, lines: list[str],
                blocks: list[Block], front_lines: int) -> list[tuple[Block, str]]:
    """Runs the page's runnable blocks in order on `server`. Returns (result_block, actual_text) pairs."""
    updates: list[tuple[Block, str]] = []
    for index, block in enumerate(blocks):
        if not block.runnable:
            continue
        report.blocks += 1
        where = f"{rel(path)}:{block.start + 1}"
        expects_error, needle = block.expects_error
        statements = split_statements("\n".join(block.body))
        actual = ""
        for position, statement in enumerate(statements):
            report.statements += 1
            ok, payload = server.query(statement)
            last = position == len(statements) - 1
            shown = " ".join(statement.split())[:110]
            if expects_error and last:
                if ok:
                    report.failures.append(f"{where}: expected an error but it succeeded: {shown}")
                else:
                    message = str(payload.get("error", ""))
                    if needle and needle.lower() not in message.lower():
                        report.failures.append(f"{where}: the error does not contain \"{needle}\": {message.strip()[:200]}")
                    actual = format_error(payload)
            elif not ok:
                report.failures.append(f"{where}: {shown}\n      -> {str(payload.get('error', '')).strip()[:300]}")
                actual = None
                break
            else:
                actual = format_table(payload)
        # A ```result block directly after this block is its expected output.
        following = blocks[index + 1] if index + 1 < len(blocks) else None
        if following and following.lang in ("result", "output") and actual is not None:
            between = lines[block.end + 1:following.start]
            if all(not ln.strip() for ln in between):
                expected = "\n".join(following.body).rstrip()
                if expected != actual.rstrip():
                    if update_results:
                        updates.append((following, actual.rstrip()))
                    else:
                        report.failures.append(
                            f"{rel(path)}:{following.start + 1}: the result block differs from what the server returned\n"
                            f"      expected:\n{indent_text(expected)}\n      actual:\n{indent_text(actual)}")
    return updates


def indent_text(text: str) -> str:
    return "\n".join("        " + ln for ln in text.split("\n"))


def apply_updates(path: Path, lines: list[str], updates: list[tuple[Block, str]]) -> None:
    for block, actual in sorted(updates, key=lambda u: -u[0].start):
        pad = block.indent
        lines[block.start + 1:block.end] = [pad + ln if ln else ln for ln in actual.split("\n")]
    path.write_text("\n".join(lines), encoding="utf-8", newline="\n")


def process_page(path: Path, args: argparse.Namespace) -> PageReport:
    report = PageReport(path)
    text = path.read_text(encoding="utf-8")
    lines = text.split("\n")
    front, front_lines = split_frontmatter(text)
    blocks = parse_blocks(lines)
    if not any(b.runnable for b in blocks):
        report.skipped = "no runnable sql blocks"
        return report
    try:
        if args.url:
            server = Server(args.url, args.timeout)
            server.wait_ready(10)
            updates = _run(path, server, front, report, args, text, lines, blocks, front_lines)
        else:
            with Container(args.image, args.timeout) as server:
                updates = _run(path, server, front, report, args, text, lines, blocks, front_lines)
    except RuntimeError as error:
        report.failures.append(f"{rel(path)}: {error}")
        return report
    if updates and args.update_results:
        apply_updates(path, lines, updates)
        report.updated = True
    return report


def _run(path, server, front, report, args, text, lines, blocks, front_lines):
    for fixture in front.get("requires", []):
        load_fixture(fixture, server)
    return verify_page(path, server, report, args.update_results, text, lines, blocks, front_lines)


def collect(targets: list[str]) -> list[Path]:
    roots = [Path(t) for t in targets] if targets else [CONTENT]
    found: list[Path] = []
    for root in roots:
        root = root if root.is_absolute() else (Path.cwd() / root)
        if root.is_file():
            found.append(root)
        else:
            found.extend(sorted(p for p in root.rglob("*.md") if not p.name.startswith("_")))
    return found


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("targets", nargs="*", help="Markdown files or directories (default: all of content/docs)")
    ap.add_argument("--image", default=os.environ.get("MNEMO_IMAGE", DEFAULT_IMAGE), help=f"image to test (default {DEFAULT_IMAGE})")
    ap.add_argument("--url", help="use this running server instead of a container per page (no isolation between pages)")
    ap.add_argument("-j", "--jobs", type=int, default=4, help="pages verified in parallel (containers at once)")
    ap.add_argument("--timeout", type=float, default=float(os.environ.get("VERIFY_TIMEOUT", "180")), help="seconds per statement")
    ap.add_argument("--update-results", action="store_true", help="rewrite ```result blocks from the server's output")
    ap.add_argument("--list", action="store_true", help="only count the runnable blocks per page")
    args = ap.parse_args()

    pages = collect(args.targets)
    if not pages:
        print("no pages found")
        return 0
    if args.list:
        for p in pages:
            blocks = parse_blocks(p.read_text(encoding="utf-8").split("\n"))
            print(f"{sum(1 for b in blocks if b.runnable):4d} runnable  {rel(p)}")
        return 0

    jobs = 1 if args.url else max(1, args.jobs)
    reports: list[PageReport] = []
    began = time.time()
    with concurrent.futures.ThreadPoolExecutor(max_workers=jobs) as pool:
        futures = {pool.submit(process_page, p, args): p for p in pages}
        for future in concurrent.futures.as_completed(futures):
            r = future.result()
            reports.append(r)
            if r.skipped:
                continue
            status = "FAIL" if r.failures else "ok  "
            print(f"{status} {rel(r.path)}  ({r.statements} statements in {r.blocks} blocks){'  [results updated]' if r.updated else ''}", flush=True)
            for failure in r.failures:
                print(f"     {failure}", flush=True)

    ran = [r for r in reports if not r.skipped]
    failed = [r for r in ran if r.failures]
    print(f"\n{len(ran)} pages with examples, {sum(r.statements for r in ran)} statements, "
          f"{len(failed)} page(s) failed, {len(reports) - len(ran)} without runnable examples, {time.time() - began:.0f}s")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
