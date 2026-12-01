---
title: "Part"
sidebar_position: 10
description: "The main analytical engine: immutable parts published by a manifest, with versions."
doc_type: reference
---

Every change publishes a new version. See [Part table administration](./part-administration.md) and [time travel](/docs/sql-reference/statements/select/time-travel). Compaction and cleanup run every `MNEMO_PART_MAINTENANCE_SECONDS`. Can live on a local or S3 storage unit.

## Syntax {#syntax}

```syntax
CREATE TABLE <table> (...) ENGINE = Part [STORAGE_UNIT <unit>]
```

## Example {#example}

```sql
CREATE DATABASE docs_engine;
USE docs_engine;
CREATE TABLE t (id Int64, kind String) ENGINE = Part;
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
