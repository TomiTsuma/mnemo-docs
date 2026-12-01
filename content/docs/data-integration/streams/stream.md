---
title: "Stream"
sidebar_position: 11
description: "A readable stream of events over a topic."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE STREAM [IF NOT EXISTS] <stream> [TOPIC <topic>] [RETAIN <n> DAYS]
SUBSCRIBE <stream> [CONSUMER_GROUP <group>] [LIMIT <n>] [MANUAL]
SELECT ... FROM <stream>
SHOW STREAMS | SHOW STREAM_METRICS
DESCRIBE STREAM <stream>
DROP STREAM [IF EXISTS] <stream>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TOPIC activity;
CREATE STREAM events TOPIC activity RETAIN 7 DAYS;
PUBLISH activity VALUES ('{"user_id":1}');
SELECT user_id FROM events;
SHOW STREAMS;
DESCRIBE STREAM events;
```
