---
title: "Replica group"
sidebar_position: 15
description: "A replication setting that tables can name."
doc_type: reference
---

:::warning
Replicas never receive data. This is placement metadata, not redundancy.
:::

## Syntax {#syntax}

```syntax
CREATE REPLICA_GROUP <name> REPLICAS <n> CONSISTENCY <level>
SHOW REPLICA_GROUPS | SHOW REPLICATION_STATUS
DESCRIBE REPLICA_GROUP <name>
DROP REPLICA_GROUP <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE REPLICA_GROUP standard_ha REPLICAS 3 CONSISTENCY QUORUM;
CREATE TABLE orders (id Int64) ENGINE = Memory REPLICA_GROUP standard_ha;
SHOW REPLICA_GROUPS;
DESCRIBE REPLICA_GROUP standard_ha;
```

A replica group cannot be dropped while a table names it:

```sql error
DROP REPLICA_GROUP standard_ha;
```

```result
Error: Exception: Replica group is in use: standard_ha
```
