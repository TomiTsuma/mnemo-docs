---
title: "Asset system tables"
sidebar_label: "System tables"
sidebar_position: 7
description: "Query run history, lineage, partitions, checks, policies, automation and sensors with ordinary SELECT statements."
doc_type: reference
---

The tables in the `system` database are read-only views of the pipeline's state. Use them like any table, with `WHERE`, `JOIN`, `GROUP BY` and `ORDER BY`. Run history (`runs`, `materializations`) is stored and survives restarts; the others show the current catalog.

```sql
CREATE DATABASE docs_sys;
USE docs_sys;
CREATE TABLE src (k Int64, v String) ENGINE = Memory;
INSERT INTO src VALUES (1, 'a'), (2, 'b');
CREATE ASSET base MATERIALIZE AS TABLE AS SELECT k, upper(v) AS v FROM src;
CREATE ASSET top MATERIALIZE AS TABLE AS SELECT k, v FROM base WHERE k > 1;
MATERIALIZE ASSET top WITH UPSTREAM;
SELECT asset, status FROM system.materializations ORDER BY asset;
```

| Table | One row per | Columns |
|---|---|---|
| `system.runs` | `MATERIALIZE` statement or backfill | `run_id`, `target`, `user`, `status` (`SUCCEEDED`, `FAILED`, `CANCELLED`), `started_at`, `finished_at`, `duration_ms`, `assets_total`, `assets_succeeded`, `error` |
| `system.materializations` | unit built (an asset, or one partition of it) | `run_id`, `asset`, `strategy`, `status` (`SUCCEEDED`, `FAILED`, `SKIPPED`, `BLOCKED`), `started_at`, `duration_ms`, `rows`, `error`, `partition` |
| `system.lineage` | edge of the asset graph | `asset`, `upstream`, `upstream_kind` |
| `system.column_lineage` | edge from an output column to an upstream column | `asset`, `column`, `upstream`, `upstream_column`, `transform` |
| `system.assets` | asset or source asset | `name`, `database`, `kind`, `strategy`, `asset_group`, `owner`, `tags`, `engine` |
| `system.asset_health` | asset | `asset`, `last_status`, `last_run_at`, `last_success_at`, `consecutive_failures`, `runs_succeeded`, `runs_failed`, `rows`, `last_error` |
| `system.partitions` | partition of a partitioned asset that was ever built | `asset`, `asset_partition`, `status`, `run_id`, `last_run_at`, `last_success_at`, `duration_ms`, `rows`, `error` |
| `system.backfills` | backfill | `backfill_id`, `asset`, `from_partition`, `to_partition`, `status`, `failed_only`, `concurrency`, `partitions_total`, `partitions_succeeded`, `partitions_failed`, `max_concurrent`, `user`, `started_at`, `finished_at`, `error` |
| `system.asset_checks` | check (newest result) | `check_name`, `asset`, `partition`, `run_id`, `status`, `severity`, `violations`, `message`, `checked_at` |
| `system.asset_check_results` | check result | same columns |
| `system.asset_policies` | asset with a policy | `asset`, `freshness_max_lag_seconds`, `refresh`, `cron`, `time_zone`, `missed_ticks` |
| `system.asset_automation` | automatic refresh (newest 1000, in memory) | `at`, `asset`, `trigger`, `status`, `detail` |
| `system.sensors` | sensor | `sensor`, `kind`, `condition`, `action`, `every_seconds`, `enabled`, `cursor`, `fires`, `last_evaluated_at`, `last_status`, `last_message` |

## Column lineage {#column-lineage}

`system.column_lineage` says which upstream columns each output column of an asset is computed from. It is derived from the asset's query alone (no schemas), so it exists as soon as the asset does.

```sql
USE docs_sys;
CREATE ASSET summary MATERIALIZE AS TABLE AS
    SELECT b.v AS label, count(*) AS n, b.k * 10 AS scaled FROM base b GROUP BY b.v, b.k;
SELECT column, upstream, upstream_column, transform FROM system.column_lineage WHERE asset = 'docs_sys.summary' ORDER BY column;
```

- `transform` is `DIRECT` (the column is passed through), `EXPRESSION` (computed from it) or `AGGREGATE`.
- Columns used only in `WHERE`, `JOIN ... ON`, `GROUP BY` or `HAVING` choose rows, not values, so they are not column lineage.
- Edges are followed through derived tables and through every branch of `UNION`, `INTERSECT` and `EXCEPT` (by position).
- `SELECT *` gives one `*` edge per base table. An unqualified column in a query with several sources is attributed to each of them and marked `AMBIGUOUS` in `transform`.
- A constant has an empty `upstream`.

To find everything a change to `base.v` can affect:

```sql
USE docs_sys;
SELECT asset, column FROM system.column_lineage WHERE upstream = 'docs_sys.base' AND upstream_column = 'v' ORDER BY asset;
```

## Behaviour {#behaviour}

- Run history keeps the newest 10,000 runs and 50,000 materializations. A backfill is one run and one materialization per partition.
- Querying a system table takes the exclusive execution lock, as the statement attaches the table for its duration; it therefore waits for a running `MATERIALIZE` to finish. Use [`SHOW ACTIVE RUNS`](./run-control.md) to see runs while they execute.
