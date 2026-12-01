---
description: "The site was rebuilt around Markdown content whose examples are executed against Mnemosyne 0.1.0-rc2."
sidebar_label: "Documentation rebuild"
sidebar_position: 1
slug: /changelog/011226-documentation-rebuild
title: "Documentation rebuild"
doc_type: changelog
---

# Documentation rebuild {#documentation-rebuild}

## Why {#why}

The old pages were hand-written React components and described features the product does not have.

## What changed {#what-changed}

- Content is Markdown in `content/docs` (90 pages). The renderer, sidebar tree, search, table of contents and
  diagrams are in `src/docs`.
- `scripts/build-docs.mjs` builds navigation and the search index and fails on broken links and anchors.
- `scripts/verify_docs.py` runs each page's `sql` blocks in a fresh container and compares `result` blocks.
- `scripts/sandbox.py` and `scripts/coverage.py` support writing.
- 72 unused source files of the old site were removed. Old URLs (for example `/sql-reference/...`) now show the
  not-found page.

## Verification {#verification}

1,165 statements in 73 pages pass against `ttsu/mnemo:0.1.0-rc2`. All 90 pages were opened in Chromium. Lint and
build pass.

## Known gaps {#known-gaps}

- Depth is uneven. `SELECT`, data types, views, connectors and search are detailed. Pipelines, streams, decision
  intelligence, machine learning, security, storage and cluster, HTTP API and reference are compact, and not every
  line of their `syntax` blocks is exercised by an example.
- Table engines have an overview, `Memory` and `Part` administration, but no page per engine.
- `UPDATE`/`DELETE`/DDL are covered briefly. There is no `EXPLAIN` page and no full grammar.
