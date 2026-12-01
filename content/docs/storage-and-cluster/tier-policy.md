---
title: "Tier policy"
sidebar_position: 11
description: "How long data counts as hot, warm and cold."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE TIER_POLICY [IF NOT EXISTS] <name> HOT <n> DAYS WARM <n> DAYS COLD {INDEFINITE | <n> DAYS}
SHOW TIER_POLICIES
DESCRIBE TIER_POLICY <name>
DROP TIER_POLICY <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TIER_POLICY standard HOT 7 DAYS WARM 30 DAYS COLD INDEFINITE;
SHOW TIER_POLICIES;
DESCRIBE TIER_POLICY standard;
```
