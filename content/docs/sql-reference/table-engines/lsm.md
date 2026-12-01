---
title: "LSM"
sidebar_position: 13
description: "A durable table that takes writes through a write-ahead log."
doc_type: reference
---

Writes are recorded in `wal.log` before they are merged.

## Syntax {#syntax}

```syntax
CREATE TABLE <table> (...) ENGINE = LSM [STORAGE_UNIT <unit>]
```

## Example {#example}

```sql
CREATE DATABASE docs_engine;
USE docs_engine;
CREATE TABLE t (id Int64, kind String) ENGINE = LSM;
INSERT INTO t VALUES (1, 'view'), (2, 'click');
SELECT * FROM t ORDER BY id;
```

```result
id  kind
--  -----
1   view
2   click
(2 rows)
```
