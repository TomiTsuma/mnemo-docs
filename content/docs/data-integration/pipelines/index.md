---
title: "Pipelines"
sidebar_label: "Pipelines"
sidebar_position: 2
description: "Define multi-step jobs made of stages and tasks, run them on demand or from a trigger, and inspect every run."
doc_type: reference
---

A pipeline is a named set of **stages**, each holding **tasks**. Running the pipeline runs the stages in `ORDER`,
and inside them each task after the tasks it depends on. Definitions are stored in the catalog and survive a restart.

## Create a pipeline {#create}

```syntax
CREATE PIPELINE [IF NOT EXISTS] <pipeline> [OWNER '<owner>']
CREATE STAGE <stage> IN PIPELINE <pipeline> ORDER <n>
CREATE TASK <task> IN STAGE <stage> IN PIPELINE <pipeline>
    TYPE {BUILT_IN | SQL BODY '<one statement>'}
    [DEPENDS ON <task> [, <task> ...]] [MAX_RETRIES <n>]
```

Some statement keywords, for example `publish`, cannot be used as stage names.

A pipeline remembers the database that was current when it was created, and runs there even when started from a
session using another database.

```sql
CREATE DATABASE docs_pipe;
USE docs_pipe;
CREATE TABLE orders (id Int64, amount Float64) ENGINE = Part;
CREATE TABLE totals (n Int64, total Float64) ENGINE = Part;
INSERT INTO orders VALUES (1, 10.5), (2, 4.5);
CREATE PIPELINE daily_totals OWNER 'analytics';
CREATE STAGE ingest IN PIPELINE daily_totals ORDER 1;
CREATE STAGE summary IN PIPELINE daily_totals ORDER 2;
CREATE TASK check_input IN STAGE ingest IN PIPELINE daily_totals TYPE BUILT_IN;
CREATE TASK summarise IN STAGE summary IN PIPELINE daily_totals
    TYPE SQL BODY 'INSERT INTO totals SELECT COUNT(*), SUM(amount) FROM orders'
    DEPENDS ON check_input MAX_RETRIES 2;
RUN PIPELINE daily_totals;
SELECT n, total FROM totals;
```

```result
n  total
-  -----
2  15
(1 row)
```

`DEPENDS ON` must name a task of the same pipeline that already exists, so create tasks in dependency order. A task
cannot depend on itself, which also rules out cycles.

## Run, pause, retry {#run}

```syntax
RUN PIPELINE <pipeline>
PAUSE PIPELINE <pipeline>
RESUME PIPELINE <pipeline>
RETRY PIPELINE <pipeline>
ALTER PIPELINE <pipeline> ...
DROP PIPELINE [IF EXISTS] <pipeline>
```

A paused pipeline rejects `RUN`:

```sql error
PAUSE PIPELINE daily_totals;
RUN PIPELINE daily_totals;
```

```result
Error: Exception: Pipeline is paused: daily_totals
```

```sql
RESUME PIPELINE daily_totals;
RUN PIPELINE daily_totals;
SELECT COUNT(*) AS runs_appended FROM totals;
```

```result
runs_appended
-------------
2
(1 row)
```

## Triggers {#triggers}

```syntax
CREATE TRIGGER <name> ON PIPELINE <pipeline> SCHEDULE '<cron: minute hour day month weekday>'
CREATE TRIGGER <name> ON PIPELINE <pipeline> ON INSERT INTO <table>
CREATE TRIGGER <name> ON PIPELINE <pipeline> ON STREAM <stream>
CREATE TRIGGER <name> ON PIPELINE <pipeline> WEBHOOK SECRET '<token>'
```

`SCHEDULE` takes a five-field cron expression with `*`, numbers, lists (`0,30`), ranges (`1-5`) and steps
(`*/15`). The watched table or stream must exist. A webhook trigger is fired over HTTP; see the
[HTTP API](/docs/interfaces/http-api).

```sql
CREATE TRIGGER every_quarter_hour ON PIPELINE daily_totals SCHEDULE '*/15 * * * *';
CREATE TRIGGER on_new_order ON PIPELINE daily_totals ON INSERT INTO orders;
SHOW TRIGGERS FROM PIPELINE daily_totals;
```

```result
name                type          schedule
------------------  ------------  ------------
every_quarter_hour  SCHEDULE      */15 * * * *
on_new_order        TABLE_INSERT
(2 rows)
```

```sql error
CREATE TRIGGER bad ON PIPELINE daily_totals SCHEDULE '1h';
```

```result
Error: Exception: Invalid cron schedule '1h': a cron expression has 5 fields (minute hour day-of-month month day-of-week), got 1
```

## Inspect {#inspect}

```sql
SHOW PIPELINES;
```

```sql
SHOW STAGES FROM PIPELINE daily_totals;
```

```result
name     stage_order  task_count
-------  -----------  ----------
ingest   1            1
summary  2            1
(2 rows)
```

```sql
SHOW TASKS FROM PIPELINE daily_totals;
```

```result
name         stage    type      depends_on
-----------  -------  --------  -----------
check_input  ingest   BUILT_IN
summarise    summary  SQL       check_input
(2 rows)
```

The following also exist. Their output contains run ids and timestamps, so no result is shown.

```sql
DESCRIBE PIPELINE daily_totals;
SHOW PIPELINE_RUNS FOR PIPELINE daily_totals;
SHOW TASK RUNS FOR PIPELINE daily_totals;
SHOW PIPELINE_METRICS FOR PIPELINE daily_totals;
```

## See also {#see-also}

- [Data quality rules](./data-quality.md)
