---
title: "Resource pool"
sidebar_position: 12
description: "A named CPU and memory allotment."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE RESOURCE_POOL [IF NOT EXISTS] <name> [CPU <n>] [MEMORY <n>]
SHOW RESOURCE_POOLS
DESCRIBE RESOURCE_POOL <name>
DROP RESOURCE_POOL <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE RESOURCE_POOL analytics CPU 4 MEMORY 8;
SHOW RESOURCE_POOLS;
DESCRIBE RESOURCE_POOL analytics;
```
