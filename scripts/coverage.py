#!/usr/bin/env python3.11
"""Measures how much of what Mnemosyne exposes the documentation mentions, by comparing lists extracted from the
product source with the text of content/docs. It answers "what is still undocumented?", not "is it correct"
(scripts/verify_docs.py checks that the examples run).

Extracted from the Mnemosyne repository (next to this one, or MNEMOSYNE_REPO):
  statements      QueryType in src/Parsers/ast.h
  SHOW forms      ShowType in src/Parsers/ast.h
  table engines   register_engine(...) in src/Storages/storage_factory.cpp
  data types      register_type(...) in src/DataTypes/data_type_factory.cpp
  functions       names compared with `fname ==` in the interpreters, and registered aggregate/scalar functions
  HTTP routes     req.path comparisons in src/Server/http_handler.cpp
  error codes     ErrorCode in src/Common/exceptions.h
  environment     getenv("...") in src and programs
  server flags    "--flag" strings in programs/server/main.cpp

A name counts as documented when it appears in the documentation text (code blocks included), case-insensitively,
as a whole word. SHOW forms accept underscores or spaces (SHOW STORAGE_UNITS and SHOW STORAGE UNITS).

  python3.11 scripts/coverage.py                 print the summary and every missing name
  python3.11 scripts/coverage.py --summary       only the percentages
  python3.11 scripts/coverage.py --json          machine-readable
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content" / "docs"
REPO = Path(os.environ.get("MNEMOSYNE_REPO", ROOT.parent / "Mnemosyne"))

# QueryType values that are variants or internals of another statement, not statements a developer types.
STATEMENT_ALIASES = {
    "METRIC_QUERY": "SELECT METRIC", "KPI_QUERY": "SELECT KPI", "ALERT_QUERY": "SELECT ALERT",
    "VISUALIZATION_QUERY": "SELECT VISUALIZATION", "DECISION_CONTROL": "DECISION",
    "PART_ADMIN": "PART",
}


def read(rel: str) -> str:
    return (REPO / rel).read_text(encoding="utf-8", errors="ignore")


def enum_values(rel: str, name: str) -> list[str]:
    match = re.search(r"enum class " + name + r"\b[^{]*\{(.*?)\};", read(rel), re.S)
    if not match:
        return []
    body = re.sub(r"//[^\n]*", "", match.group(1))
    return list(dict.fromkeys(re.findall(r"\b([A-Z][A-Z0-9_]+)\b", body)))


def literals(rel_glob: str, pattern: str) -> list[str]:
    found: list[str] = []
    for path in glob.glob(str(REPO / rel_glob), recursive=True):
        text = Path(path).read_text(encoding="utf-8", errors="ignore")
        found.extend(re.findall(pattern, text))
    return list(dict.fromkeys(found))


def extract() -> dict[str, list[str]]:
    statements = [STATEMENT_ALIASES.get(v, v) for v in enum_values("src/Parsers/ast.h", "QueryType")]
    statements = [s for s in dict.fromkeys(statements) if s not in ("SELECT METRIC", "SELECT KPI", "SELECT ALERT", "SELECT VISUALIZATION")]
    show = [v.replace("CREATE_TABLE", "CREATE TABLE") for v in enum_values("src/Parsers/ast.h", "ShowType")]
    engines = literals("src/Storages/storage_factory.cpp", r'register_engine\("(\w+)"')
    data_types = literals("src/DataTypes/data_type_factory.cpp", r'register_type\("(\w+)"')
    function_names = literals("src/Interpreters/*.cpp", r'\bfname\s*==\s*"([A-Za-z_]\w*)"')
    function_names += literals("src/Functions/function_factory.cpp", r'register_function\("(\w+)"')
    function_names += literals("src/AggregateFunctions/*.cpp", r'register_(?:aggregate_)?function\("(\w+)"')
    routes = literals("src/Server/http_handler.cpp", r'req\.path\s*==\s*"(/[^"]*)"')
    routes += literals("src/Server/http_handler.cpp", r'req\.path\.rfind\("(/[^"]*)"')
    errors = enum_values("src/Common/exceptions.h", "ErrorCode")
    getenv = r'getenv\("([A-Z][A-Z0-9_]+)"\)'
    env = [v for g in ("src/**/*.cpp", "src/**/*.h", "programs/**/*.cpp") for v in literals(g, getenv)]
    env += literals("ml_runtime/*.py", r'environ(?:\.get)?\(?\[?["\']([A-Z][A-Z0-9_]+)["\']')
    flags = literals("programs/server/main.cpp", r'"(--[a-z][a-z-]+)"')
    return {
        "statements": statements,
        "SHOW forms": show,
        "table engines": engines,
        "data types": data_types,
        # `__IS_NULL`, `__IN_LIST` and the like are what the parser turns IS NULL and IN (...) into, not functions a user calls.
        "functions": sorted({n for n in function_names if not n.startswith("__")}, key=str.lower),
        "HTTP routes": list(dict.fromkeys(routes)),
        "error codes": errors,
        "environment variables": list(dict.fromkeys(env)),
        "server flags": flags,
    }


def docs_text() -> str:
    parts = []
    for path in sorted(CONTENT.rglob("*.md")):
        parts.append(path.read_text(encoding="utf-8"))
    return "\n".join(parts)


def mentioned(category: str, name: str, text: str, upper: str) -> bool:
    if category == "SHOW forms":
        # The ShowType name is not always what is typed: SHOW PARTITIONS OF <asset>, SHOW PROJECTS (one of the entity plurals).
        spelled = {"ASSET_PARTITIONS": "PARTITIONS OF", "ENTITIES": "PROJECTS"}.get(name, name)
        words = spelled.replace("_", r"[_ ]")
        return re.search(r"\bSHOW\s+" + words + r"\b", upper) is not None
    if category == "statements":
        return re.search(r"(?m)^\s*" + name.replace("_", r"[_ ]") + r"\b", upper) is not None or \
            re.search(r"\b" + name.replace("_", r"[_ ]") + r"\b", upper) is not None
    if category == "HTTP routes":
        return name in text
    if category in ("server flags",):
        return name in text
    return re.search(r"\b" + re.escape(name.upper()) + r"\b", upper) is not None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--summary", action="store_true")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()

    if not REPO.exists():
        print(f"Mnemosyne repository not found at {REPO} (set MNEMOSYNE_REPO)", file=sys.stderr)
        return 2
    text = docs_text()
    upper = text.upper()
    report = {}
    for category, names in extract().items():
        missing = [n for n in names if not mentioned(category, n, text, upper)]
        report[category] = {"total": len(names), "documented": len(names) - len(missing), "missing": missing}

    if args.json:
        print(json.dumps(report, indent=1))
        return 0
    for category, r in report.items():
        pct = 100 * r["documented"] / r["total"] if r["total"] else 100
        print(f"{category:24s} {r['documented']:4d} / {r['total']:<4d} {pct:5.0f}%")
        if r["missing"] and not args.summary:
            print("    missing: " + ", ".join(r["missing"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
