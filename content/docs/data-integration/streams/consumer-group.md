---
title: "Consumer group"
sidebar_position: 12
description: "Remembers how far a consumer has read a stream."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE CONSUMER_GROUP [IF NOT EXISTS] <group>
SUBSCRIBE <stream> CONSUMER_GROUP <group> [LIMIT <n>] [MANUAL]
COMMIT STREAM <stream> CONSUMER_GROUP <group> OFFSET <n>
REPLAY STREAM <stream> FROM '<time>' [TO '<time>'] CONSUMER_GROUP <group>
SHOW CONSUMER_GROUPS
DESCRIBE CONSUMER_GROUP <group>
DROP CONSUMER_GROUP [IF EXISTS] <group>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TOPIC activity;
CREATE STREAM events TOPIC activity;
CREATE CONSUMER_GROUP billing;
PUBLISH activity VALUES ('{"user_id":1}');
SUBSCRIBE events CONSUMER_GROUP billing MANUAL;
COMMIT STREAM events CONSUMER_GROUP billing OFFSET 1;
SHOW CONSUMER_GROUPS;
DESCRIBE CONSUMER_GROUP billing;
```
