---
title: "Job"
sidebar_position: 14
description: "A catalog record that schedules work for a pipeline."
doc_type: reference
---

**Deprecated.** `JOB` is a record that nothing runs: no scheduler reads it. To run work on a schedule use [`ALTER ASSET ... SET REFRESH EVERY`](../assets/automation.md) for assets or a [trigger](./trigger.md) for pipelines. The statement stays so that existing catalogs load, and will be removed no earlier than the release after the one that announces this.

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only. To run a pipeline on a schedule, use a [trigger](./trigger.md).

## Syntax {#syntax}

```syntax
CREATE JOB <job> FOR PIPELINE <pipeline> SCHEDULE '<cron>'
SHOW JOBS
DESCRIBE JOB <job>
DROP JOB <job>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE PIPELINE nightly OWNER 'analytics';
CREATE JOB refresh_sales FOR PIPELINE nightly SCHEDULE '0 2 * * *';
SHOW JOBS;
DESCRIBE JOB refresh_sales;
DROP JOB refresh_sales;
```
