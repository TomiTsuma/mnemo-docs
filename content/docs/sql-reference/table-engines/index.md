---
title: "Table engines"
sidebar_label: "Table engines"
sidebar_position: 6
description: "How a table stores its data: Part, File, Row, LSM, TimeSeries, Dictionary and Memory."
doc_type: reference
---

The engine is chosen with `ENGINE = <name>` in [`CREATE TABLE`](/docs/sql-reference/statements/tables#create-table).

| Engine | Survives a restart | Use it for | Notes |
|---|---|---|---|
| `Part` | Yes | Most analytical tables | Immutable parts published by a manifest; supports [time travel](/docs/sql-reference/statements/select/time-travel) |
| `File` | Yes | Simple durable tables | Local or S3 storage unit |
| `Row` | Yes | Row-oriented data | |
| `LSM` | Yes | Frequent small writes | Write-ahead log |
| `TimeSeries` | Yes | Time-stamped measurements | |
| `Dictionary` | Yes | Small key-value lookups | First column is the key; `INSERT` of an existing key replaces the row; the whole file is rewritten on each change |
| [`Memory`](./memory.md) | **No** | Temporary data and tests | |

Disk-backed engines live on the storage unit `su_default` (`./data`, `/app/data` in the image) unless the table
names another [storage unit](/docs/storage-and-cluster#storage-units). Mount that directory and the catalog on
persistent volumes.

## Examples {#examples}

```sql
CREATE DATABASE docs_engines;
USE docs_engines;
CREATE TABLE events (id Int64, kind String) ENGINE = Part;
CREATE TABLE readings (ts DateTime, v Float64) ENGINE = TimeSeries;
CREATE TABLE kv (k String, v Int64) ENGINE = Dictionary;
INSERT INTO kv VALUES ('a', 1), ('b', 2);
INSERT INTO kv VALUES ('a', 10);
SELECT k, v FROM kv ORDER BY k;
```

```result
k  v
-  --
a  10
b  2
(2 rows)
```

All engines accept `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE TABLE` and
[`ALTER TABLE`](/docs/sql-reference/statements/tables#alter-table), with one exception: a `Dictionary` table
refuses `ADD COLUMN` and `DROP COLUMN`.
