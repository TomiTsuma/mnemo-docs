---
description: "Every sidebar dropdown has items, and every first-class entity has its own page."
sidebar_label: "Entities and navigation"
sidebar_position: 2
slug: /changelog/entities-and-navigation
title: "Entities and navigation"
doc_type: changelog
---

# Entities and navigation {#entities-and-navigation}

## Why {#why}

Many sidebar groups held only an overview page, so they opened to nothing, and many entities had no page.

## What changed {#what-changed}

- One page per first-class entity, with syntax and an example that runs against `ttsu/mnemo:0.1.0-rc2`.
- A "First-class entities" dropdown and index page listing all 56. `_category_.json` now accepts `links`.
- Single-page sections were split into several pages; table engines have one page each.
- The build fails when a sidebar group has no pages or a category link is broken.
- A dropdown the reader opened stays open while they move between pages.
- The top-bar link to a page that did not exist now points to the reference section.

## Known limits {#known-limits}

- Entity pages are compact: syntax and one example. Their example output is not shown.
- Lines in `syntax` blocks with options (for example `ALTER CLUSTER <cluster> ...`) are not all exercised.
- Index, schema, job, monitor, graph, vector index and knowledge base are documented as catalog definitions
  only: the source shows no statement that acts on them.
