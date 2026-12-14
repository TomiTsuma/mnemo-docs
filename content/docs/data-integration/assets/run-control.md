---
title: "Run control and metrics"
sidebar_label: "Run control"
sidebar_position: 6
description: "Limit, cancel and resume materialization runs, and scrape pipeline metrics with Prometheus."
doc_type: reference
---

## Syntax {#syntax}

```syntax
MATERIALIZE ASSET <asset> [WITH UPSTREAM | WITH DOWNSTREAM] [CONCURRENCY <n>] [TIMEOUT '<duration>']
MATERIALIZE GROUP <group> [CONCURRENCY <n>] [TIMEOUT '<duration>']
MATERIALIZE RESUME '<run id>' [CONCURRENCY <n>] [TIMEOUT '<duration>']
SHOW ACTIVE RUNS
CANCEL RUN '<run id>'
GET /metrics/prometheus
```

| Clause | Meaning |
|---|---|
| `CONCURRENCY n` | Up to `n` units build at once (default 4, at most 32). |
| `TIMEOUT 'd'` | No unit starts after `d`, and units still running are stopped when it is up. The run is `FAILED` with `timed out after N s`. |
| `CANCEL RUN` | Stops the run: units not started are `SKIPPED` (`run cancelled`), running units stop within a batch of rows. The run is `CANCELLED`. Only the run's owner or `admin` may cancel it. |
| `MATERIALIZE RESUME` | Re-plans the run's target and builds only what that run did not complete: failed, skipped, blocked and cancelled units. Units that succeeded are not built again. |
| `SHOW ACTIVE RUNS` | `run_id`, `target`, `user`, `started_at`, `status` (`RUNNING` or `CANCELLING`), `units_done`, `units_total`, `timeout_seconds`. |

`CANCEL RUN`, `SHOW ACTIVE RUNS` and the metrics endpoint take **no execution lock**, so they work while a long run is executing. (This is why active runs are a statement and not a system table: system tables are attached under the exclusive lock.)

## Examples {#examples}

```sql
CREATE DATABASE docs_runs;
USE docs_runs;
CREATE TABLE src (k Int64) ENGINE = Memory;
INSERT INTO src VALUES (1), (2), (3);
CREATE ASSET first MATERIALIZE AS TABLE AS SELECT count(*) AS n FROM src;
CREATE ASSET second MATERIALIZE AS TABLE AS SELECT no_such_column FROM first;
CREATE ASSET third MATERIALIZE AS TABLE AS SELECT n FROM first JOIN second ON 1 = 1;
SHOW ACTIVE RUNS;
```

A run that fails in the middle:

```sql error="Materializing"
USE docs_runs;
MATERIALIZE ASSET third WITH UPSTREAM;
```

```sql
USE docs_runs;
SELECT asset, status FROM system.materializations ORDER BY run_id DESC, asset LIMIT 3;
```

Fix the definition and resume: `first` is not built again.

```sql
USE docs_runs;
CREATE OR REPLACE ASSET second MATERIALIZE AS TABLE AS SELECT n * 2 AS d FROM first;
CREATE OR REPLACE ASSET third MATERIALIZE AS TABLE AS SELECT n + d AS m FROM first JOIN second ON 1 = 1;
SELECT run_id FROM system.runs WHERE status = 'FAILED' ORDER BY run_id DESC LIMIT 1;
```

Pass that run id to `MATERIALIZE RESUME '<run id>'`. `CANCEL RUN '<run id>'` is used the same way with the id from `SHOW ACTIVE RUNS`.

## Prometheus metrics {#metrics}

`GET /metrics/prometheus` returns the text exposition format (0.0.4):

| Metric | Labels |
|---|---|
| `mnemosyne_asset_runs_total` | `status` |
| `mnemosyne_asset_materializations_total` | `status` |
| `mnemosyne_asset_check_results_total` | `status`, `severity` |
| `mnemosyne_active_runs` | |
| `mnemosyne_asset_last_success_timestamp_seconds` | `asset` |
| `mnemosyne_asset_consecutive_failures` | `asset` |
| `mnemosyne_sensor_fires_total` | `sensor` |
| `mnemosyne_sensor_enabled` | `sensor` |

An alert on `time() - mnemosyne_asset_last_success_timestamp_seconds > 3600` is a freshness alert that does not depend on any policy in the server.

## Behaviour {#behaviour}

- A cancelled unit is recorded as a failed build of that asset (the error says it was cancelled).
- A statement is also subject to the server's query time limit (`MNEMO_QUERY_TIMEOUT_SECONDS`, default 300) on the thread that runs it; `TIMEOUT` is the limit of the whole run.
- A run that succeeded has nothing to resume (`nothing to resume`); an unknown run id is an error.

## See also {#see-also}

[Create and materialize](./assets.md), [System tables](./system-tables.md).
