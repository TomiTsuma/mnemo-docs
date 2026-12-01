---
title: "Stream processor"
sidebar_position: 14
description: "A stored SELECT that handles new stream events each time it runs."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE STREAM_PROCESSOR [IF NOT EXISTS] <name> [INTO <table>] AS SELECT ... FROM <stream> [WHERE ...]
RUN STREAM_PROCESSOR <name>
SHOW STREAM_PROCESSORS
DESCRIBE STREAM_PROCESSOR <name>
DROP STREAM_PROCESSOR <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TOPIC payments;
CREATE STREAM txns TOPIC payments;
CREATE TABLE flagged (amount Int64) ENGINE = Memory;
CREATE STREAM_PROCESSOR large INTO flagged AS SELECT amount FROM txns WHERE amount > 100;
PUBLISH payments VALUES ('{"amount":250}');
RUN STREAM_PROCESSOR large;
SHOW STREAM_PROCESSORS;
DESCRIBE STREAM_PROCESSOR large;
SELECT amount FROM flagged;
```
