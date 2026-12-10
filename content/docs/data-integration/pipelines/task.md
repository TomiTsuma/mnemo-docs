---
title: "Task"
sidebar_position: 12
description: "One unit of work in a stage: a SQL statement, a connector ingest, a data quality check or a built-in step."
doc_type: reference
---

`DEPENDS ON` names an existing task of the same pipeline.

## Syntax {#syntax}

```syntax
CREATE TASK <task> IN STAGE <stage> IN PIPELINE <pipeline>
    TYPE {BUILT_IN | SQL BODY '<statement>' | INGEST BODY '<ingest>' | QUALITY BODY '<rules>'}
    [DEPENDS ON <task> [, ...]] [MAX_RETRIES <n>] [BACKOFF <ms>] [TIMEOUT <seconds>]
SHOW TASKS FROM PIPELINE <pipeline>
SHOW TASK RUNS [FOR PIPELINE <pipeline>]
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE PIPELINE nightly OWNER 'analytics';
CREATE STAGE ingest IN PIPELINE nightly ORDER 1;
CREATE TASK prepare IN STAGE ingest IN PIPELINE nightly TYPE SQL BODY 'CREATE TABLE IF NOT EXISTS out (id Int64) ENGINE = Memory';
CREATE TASK load_rows IN STAGE ingest IN PIPELINE nightly TYPE SQL BODY 'INSERT INTO out VALUES (1)' DEPENDS ON prepare MAX_RETRIES 1;
SHOW TASKS FROM PIPELINE nightly;
RUN PIPELINE nightly;
SHOW TASK RUNS FOR PIPELINE nightly;
```

## Run context {#run-context}

A `SQL` task body may contain `{{ name }}` placeholders, filled in when the task runs.

| Placeholder | Value |
|---|---|
| `{{ run_id }}`, `{{ pipeline }}`, `{{ task }}`, `{{ trigger }}` | Identifiers; `trigger` is `manual` for `RUN PIPELINE` |
| `{{ now }}`, `{{ attempt }}` | Start of the task (UTC); 1 for the first try |
| `{{ last_success_at }}` | Start of the latest successful run, or `1970-01-01 00:00:00` |
| `{{ trigger.payload }}`, `{{ trigger.payload.<path> }}` | The webhook body or `PAYLOAD`, or one value of it (`a.b.0`) |

A placeholder must sit **inside a single-quoted string**. The value is inserted as text with each `'` doubled, so an
outside payload cannot become SQL. A placeholder outside quotes, an unknown name or a missing field fails the task.

```sql
CREATE DATABASE docs_ctx;
USE docs_ctx;
CREATE TABLE run_log (pipeline String, source String);
CREATE PIPELINE ctx OWNER 'analytics';
CREATE STAGE s IN PIPELINE ctx ORDER 1;
CREATE TASK log_run IN STAGE s IN PIPELINE ctx TYPE SQL BODY 'INSERT INTO run_log VALUES (''{{ pipeline }}'', ''{{ trigger.payload.source }}'')';
RUN PIPELINE ctx PAYLOAD '{"source": "backfill"}';
SELECT * FROM run_log;
```

```result
pipeline  source
--------  --------
ctx       backfill
(1 row)
```

## INGEST tasks {#ingest}

```syntax
FROM <connector>.<resource> INTO <table> (<column>, ...) [SINCE <column>]
```

The task body above loads a connector resource into a table, matching columns by name and converting values to the
table's types. `SINCE <column>` loads only rows whose column is greater than `{{ last_success_at }}`; it compares
text, so the column must hold ISO timestamps. A malformed body is refused by `CREATE TASK`.

```sql no-run
CREATE TASK orders IN STAGE s IN PIPELINE sync TYPE INGEST
    BODY 'FROM api.orders INTO staging (order_id, total, updated_at) SINCE updated_at'
    MAX_RETRIES 3 BACKOFF 500 TIMEOUT 60;
```

A row can be loaded twice across runs, so for exactly-once results use a `SQL` task with
[`ON CONFLICT`](/docs/sql-reference/statements/data-changes#on-conflict).

## Retries and timeout {#retries}

| Clause | Meaning |
|---|---|
| `MAX_RETRIES n` | Extra tries after a failure, at most 100 |
| `BACKOFF ms` | Wait before the first retry, doubled each time, at most 60000 |
| `TIMEOUT s` | Seconds for all tries together, at most 86400 |

`TIMEOUT` stops further retries; it **does not interrupt** an attempt already running. A run holds the server's
execution lock, so a long `BACKOFF` delays other requests. `SHOW TASK RUNS` has an `attempts` column.
