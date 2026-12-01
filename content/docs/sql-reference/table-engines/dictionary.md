---
title: "Dictionary"
sidebar_position: 15
description: "A durable key-value table keyed by its first column."
doc_type: reference
---

The first column is the key: inserting an existing key replaces the row, and rows keep the order of first insertion. The whole file is rewritten on each change, so keep it small. `ADD COLUMN` and `DROP COLUMN` are refused.

## Syntax {#syntax}

```syntax
CREATE TABLE <table> (...) ENGINE = Dictionary [STORAGE_UNIT <unit>]
```

## Example {#example}

```sql
CREATE DATABASE docs_engine;
USE docs_engine;
CREATE TABLE t (k String, v Int64) ENGINE = Dictionary;
INSERT INTO t VALUES ('a', 1), ('b', 2), ('a', 3);
SELECT * FROM t ORDER BY k;
```

```result
k  v
-  -
a  3
b  2
(2 rows)
```
