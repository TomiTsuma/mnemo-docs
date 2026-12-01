---
title: "Decision"
sidebar_position: 15
description: "A statement that runs when a condition holds, optionally after approval."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE DECISION <name> DO '<statement>' WHEN '<condition>' [REQUIRES APPROVAL]
APPROVE DECISION <name>
EXECUTE DECISION <name>
SHOW DECISIONS
DESCRIBE DECISION <name>
DROP DECISION <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE actions (code Int32) ENGINE = Memory;
CREATE DECISION add_capacity DO 'INSERT INTO actions VALUES (1)' WHEN '1 = 1' REQUIRES APPROVAL;
SHOW DECISIONS;
DESCRIBE DECISION add_capacity;
APPROVE DECISION add_capacity;
EXECUTE DECISION add_capacity;
```
