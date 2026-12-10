---
title: "Trigger"
sidebar_position: 13
description: "Starts a pipeline on a schedule, a table insert, a stream event or a webhook call."
doc_type: reference
---

The cron expression has five fields. The webhook token is not shown again.

A webhook is called with `POST /webhooks/<pipeline>/<trigger>`. The request body (at most 64 KiB) is available to
the run as [`{{ trigger.payload }}`](/docs/data-integration/pipelines/task#run-context). A call that arrives while
the pipeline is already running is dropped.

## Syntax {#syntax}

```syntax
CREATE TRIGGER <name> ON PIPELINE <pipeline> SCHEDULE '<cron>'
CREATE TRIGGER <name> ON PIPELINE <pipeline> ON INSERT INTO <table>
CREATE TRIGGER <name> ON PIPELINE <pipeline> ON STREAM <stream>
CREATE TRIGGER <name> ON PIPELINE <pipeline> WEBHOOK SECRET '<token>'
SHOW TRIGGERS FROM PIPELINE <pipeline>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE PIPELINE nightly OWNER 'analytics';
CREATE TABLE orders (id Int64) ENGINE = Memory;
CREATE STREAM clicks;
CREATE TRIGGER hourly ON PIPELINE nightly SCHEDULE '0 * * * *';
CREATE TRIGGER on_order ON PIPELINE nightly ON INSERT INTO orders;
CREATE TRIGGER on_click ON PIPELINE nightly ON STREAM clicks;
CREATE TRIGGER hook ON PIPELINE nightly WEBHOOK SECRET 'example-token';
SHOW TRIGGERS FROM PIPELINE nightly;
```
