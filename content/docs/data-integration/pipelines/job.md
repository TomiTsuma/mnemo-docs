---
title: "Job"
sidebar_position: 14
description: "A catalog record that schedules work for a pipeline."
doc_type: reference
---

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
