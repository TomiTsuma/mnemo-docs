---
title: "File"
sidebar_position: 11
description: "A durable table stored in files on a storage unit."
doc_type: reference
---

Can live on a local or S3 storage unit.

## Syntax {#syntax}

```syntax
CREATE TABLE <table> (...) ENGINE = File [STORAGE_UNIT <unit>]
```

## Example {#example}

```sql
CREATE DATABASE docs_engine;
USE docs_engine;
CREATE TABLE t (id Int64, kind String) ENGINE = File;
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
