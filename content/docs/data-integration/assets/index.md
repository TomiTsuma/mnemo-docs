---
title: "Assets"
sidebar_label: "Assets"
sidebar_position: 1
description: "Define tables as queries, let Mnemosyne infer the dependencies, and keep them built, checked and fresh."
doc_type: overview
---

An **asset** is a table (or view) that is defined by the query that produces it. You write the query; Mnemosyne reads it to find what it depends on, builds the assets in dependency order, records every run, and can keep them fresh on its own.

```sql no-run
CREATE ASSET revenue MATERIALIZE AS TABLE AS SELECT region, sum(amount) AS total FROM orders GROUP BY region;
MATERIALIZE ASSET revenue;
```

Dependencies are **inferred, not declared**: the query is parsed and every table it reads (in `FROM`, joins, subqueries, `CASE`, `IN`, window clauses) becomes an upstream. An asset may read another asset or an ordinary table.

| Page | What it covers |
|---|---|
| [Create and materialize](./assets.md) | `CREATE ASSET`, `MATERIALIZE`, strategies, groups, source assets, lineage, `EXPLAIN MATERIALIZE`. |
| [Partitions and backfills](./partitions.md) | `PARTITIONED BY`, `MATERIALIZE ... PARTITION`, `BACKFILL`, partition mappings. |
| [Checks](./checks.md) | `CREATE CHECK`: SQL, freshness and schema checks that can block downstream assets. |
| [Automation and sensors](./automation.md) | `ALTER ASSET ... SET FRESHNESS / REFRESH`, `CREATE SENSOR`. |
| [Run control](./run-control.md) | `CONCURRENCY`, `TIMEOUT`, `CANCEL RUN`, `MATERIALIZE RESUME`, Prometheus metrics. |
| [System tables](./system-tables.md) | `system.runs`, `system.materializations`, `system.lineage`, `system.column_lineage`, and the rest. |

## What is not here {#limits}

Assets are an interface for developers writing MnemoSQL; there is no graph or timeline view in this documentation. Not implemented in this release: static and dynamic partitions, multi-dimensional partitions, a run queue with priorities, per-pool concurrency limits, typed run parameters, applying a directory of definition files, database cloning, and asset unit-test fixtures.
