---
title: "Stage"
sidebar_position: 11
description: "An ordered step of a pipeline that groups tasks."
doc_type: reference
---

Stages run in ascending `ORDER`.

## Syntax {#syntax}

```syntax
CREATE STAGE <stage> IN PIPELINE <pipeline> ORDER <n>
SHOW STAGES FROM PIPELINE <pipeline>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE PIPELINE nightly OWNER 'analytics';
CREATE STAGE ingest IN PIPELINE nightly ORDER 1;
CREATE STAGE report IN PIPELINE nightly ORDER 2;
SHOW STAGES FROM PIPELINE nightly;
```
