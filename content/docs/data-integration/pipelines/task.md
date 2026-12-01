---
title: "Task"
sidebar_position: 12
description: "One unit of work in a stage: a built-in step or a SQL statement."
doc_type: reference
---

`DEPENDS ON` names an existing task of the same pipeline.

## Syntax {#syntax}

```syntax
CREATE TASK <task> IN STAGE <stage> IN PIPELINE <pipeline>
    TYPE {BUILT_IN | SQL BODY '<statement>'}
    [DEPENDS ON <task> [, ...]] [MAX_RETRIES <n>]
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
