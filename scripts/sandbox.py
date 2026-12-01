#!/usr/bin/env python3.11
"""Throwaway Mnemosyne servers for trying statements while writing documentation.

Every author needs a server of their own: `USE` is per credential and an --insecure server has one anonymous
credential, so two people sharing a server change each other's current database.

  python3.11 scripts/sandbox.py start --name widgets            start a server, print its URL
  python3.11 scripts/sandbox.py start --name widgets --atlas    ... with the Atlas demo dataset loaded
  python3.11 scripts/sandbox.py sql http://127.0.0.1:PORT "SELECT 1 AS one"
  python3.11 scripts/sandbox.py sql http://127.0.0.1:PORT -f try.sql     run a file, statement by statement
  python3.11 scripts/sandbox.py stop widgets
  python3.11 scripts/sandbox.py stop-all                        stop every sandbox started by this tool

`sql` prints each statement's output in exactly the format a ```result block uses.
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_docs import (DEFAULT_IMAGE, Server, free_port, format_error, format_table,  # noqa: E402
                         load_fixture, split_statements)

PREFIX = "mnemo-docs-sb-"


def start(args: argparse.Namespace) -> int:
    name = PREFIX + args.name
    port = free_port()
    subprocess.run(["docker", "rm", "-f", name], capture_output=True)
    command = [
        "docker", "run", "-d", "--rm", "--name", name, "-p", f"127.0.0.1:{port}:1143",
        "--tmpfs", "/app/data:rw,mode=1777", "--tmpfs", "/app/mnemo_catalog:rw,mode=1777",
        "--tmpfs", "/app/mnemo_models:rw,mode=1777", args.image, "--insecure",
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode != 0:
        print(result.stderr.strip(), file=sys.stderr)
        return 1
    server = Server(f"http://127.0.0.1:{port}", 120)
    server.wait_ready()
    if args.atlas:
        load_fixture("atlas", server)
    print(server.base_url)
    return 0


def run_sql(args: argparse.Namespace) -> int:
    text = Path(args.file).read_text(encoding="utf-8") if args.file else args.sql
    if not text:
        print("give a statement or -f file", file=sys.stderr)
        return 2
    server = Server(args.url, args.timeout)
    status = 0
    for statement in split_statements(text):
        print(f"> {' '.join(statement.split())[:160]}")
        ok, payload = server.query(statement)
        print(format_table(payload) if ok else format_error(payload))
        print()
        status = status or (0 if ok else 1)
    return status


def stop(args: argparse.Namespace) -> int:
    name = args.name if args.name.startswith(PREFIX) else PREFIX + args.name
    subprocess.run(["docker", "rm", "-f", name], capture_output=True)
    return 0


def stop_all(_: argparse.Namespace) -> int:
    listed = subprocess.run(["docker", "ps", "-q", "--filter", f"name={PREFIX}"], capture_output=True, text=True)
    for container in listed.stdout.split():
        subprocess.run(["docker", "rm", "-f", container], capture_output=True)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="command", required=True)

    p = sub.add_parser("start")
    p.add_argument("--name", required=True, help="short name; the container is mnemo-docs-sb-<name>")
    p.add_argument("--image", default=os.environ.get("MNEMO_IMAGE", DEFAULT_IMAGE))
    p.add_argument("--atlas", action="store_true", help="load the Atlas demo dataset (93 tables, tier XS)")
    p.set_defaults(run=start)

    p = sub.add_parser("sql")
    p.add_argument("url")
    p.add_argument("sql", nargs="?", default="")
    p.add_argument("-f", "--file")
    p.add_argument("--timeout", type=float, default=180)
    p.set_defaults(run=run_sql)

    p = sub.add_parser("stop")
    p.add_argument("name")
    p.set_defaults(run=stop)

    p = sub.add_parser("stop-all")
    p.set_defaults(run=stop_all)

    args = ap.parse_args()
    return args.run(args)


if __name__ == "__main__":
    sys.exit(main())
