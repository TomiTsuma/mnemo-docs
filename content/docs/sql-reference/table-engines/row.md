---
title: "Row"
sidebar_position: 12
description: "A durable row-oriented table."
doc_type: reference
---

Suited to reading whole rows.

## Syntax {#syntax}

```syntax
CREATE TABLE <table> (...) ENGINE = Row [STORAGE_UNIT <unit>]
```

## Example {#example}

```sql
CREATE DATABASE docs_engine;
USE docs_engine;
CREATE TABLE t (id Int64, kind String) ENGINE = Row;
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
