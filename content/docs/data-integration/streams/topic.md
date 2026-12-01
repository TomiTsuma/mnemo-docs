---
title: "Topic"
sidebar_position: 10
description: "The named log that events are published to."
doc_type: reference
---

A topic accepts events only when at least one stream reads it.

## Syntax {#syntax}

```syntax
CREATE TOPIC [IF NOT EXISTS] <topic> [PARTITIONS <n>] [RETAIN <n> DAYS]
PUBLISH <topic> VALUES ('<event>')
SHOW TOPICS
DESCRIBE TOPIC <topic>
DROP TOPIC [IF EXISTS] <topic>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TOPIC activity PARTITIONS 4 RETAIN 30 DAYS;
CREATE STREAM events TOPIC activity;
PUBLISH activity VALUES ('{"user_id":1}');
SHOW TOPICS;
DESCRIBE TOPIC activity;
```

A topic cannot be dropped while a stream is bound to it:

```sql error
DROP TOPIC activity;
```

```result
Error: Exception: Cannot drop topic activity: stream events is bound to it
```
