---
title: "Shard group"
sidebar_position: 16
description: "A hash-sharding rule over a key."
doc_type: reference
---

:::warning
Rows are not distributed to other servers. All rows stay on the server that received them.
:::

## Syntax {#syntax}

```syntax
CREATE SHARD_GROUP <name> TYPE HASH KEY <column> SHARDS <n>
REBALANCE SHARD_GROUP <name>
SHOW SHARD_GROUPS | SHOW SHARDS | SHOW SHARD_STATUS
DESCRIBE SHARD_GROUP <name>
DROP SHARD_GROUP <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE SHARD_GROUP by_customer TYPE HASH KEY customer_id SHARDS 4;
SHOW SHARD_GROUPS;
DESCRIBE SHARD_GROUP by_customer;
```
