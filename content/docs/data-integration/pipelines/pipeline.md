---
title: "Pipeline"
sidebar_position: 10
description: "A named job made of stages and tasks."
doc_type: reference
---

A pipeline remembers the database it was created in and runs there. A walkthrough is in the [pipelines overview](./index.md).

## Syntax {#syntax}

```syntax
CREATE PIPELINE [IF NOT EXISTS] <pipeline> [OWNER '<owner>']
RUN | PAUSE | RESUME | RETRY PIPELINE <pipeline>
SHOW PIPELINES
DESCRIBE PIPELINE <pipeline>
DROP PIPELINE [IF EXISTS] <pipeline>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE PIPELINE nightly OWNER 'analytics';
CREATE STAGE ingest IN PIPELINE nightly ORDER 1;
CREATE TASK check IN STAGE ingest IN PIPELINE nightly TYPE BUILT_IN;
RUN PIPELINE nightly;
PAUSE PIPELINE nightly;
RESUME PIPELINE nightly;
SHOW PIPELINES;
DESCRIBE PIPELINE nightly;
DROP PIPELINE nightly;
```
