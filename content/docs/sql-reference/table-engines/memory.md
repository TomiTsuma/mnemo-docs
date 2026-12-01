---
title: "Memory engine"
sidebar_label: "Memory"
sidebar_position: 3
description: "ENGINE = Memory keeps a table in server memory only: no files, nothing survives a restart."
doc_type: reference
---

`ENGINE = Memory` stores a table's columns in the server's memory. It never writes a file, so it has no storage
unit, no schema file and no recovery: when the server stops, the table and its rows are gone.

Use it for scratch tables, intermediate results and lookups that a pipeline or an application rebuilds at startup.
Do not use it for anything you need after a restart (see [Durability](/docs/sql-reference/table-engines)).

## Syntax {#syntax}

```syntax
CREATE TABLE [IF NOT EXISTS] [db.]name (column type [, ...]) ENGINE = Memory
```

| Clause | Required | Default | Meaning |
|---|---|---|---|
| `ENGINE = Memory` | yes (to get this engine) | `File` when `ENGINE` is omitted | The engine name is case-sensitive: `memory` and `MEMORY` raise `Unknown storage engine`. |
| `STORAGE_UNIT` | not allowed | none | Rejected: a Memory table has no disk. |
| `TIER_POLICY`, `SHARD_GROUP`, `REPLICA_GROUP` | optional | none | Validated like for any table; a Memory table does not act on a tier policy. |

The engine takes no options. A trailing `SETTINGS (key = value)` list is accepted by the parser and ignored by every
engine.

## Examples {#examples}

A Memory table keeps rows in insertion order and keeps duplicates.

```sql
CREATE DATABASE docs_memory;
USE docs_memory;
CREATE TABLE session_cache (session_id String, user_id Int64, last_seen Int64) ENGINE = Memory;
INSERT INTO session_cache VALUES ('s-1', 10, 1700000000), ('s-2', 11, 1700000050), ('s-1', 10, 1700000100);
SELECT * FROM session_cache;
```

```result
session_id  user_id  last_seen
----------  -------  ----------
s-1         10       1700000000
s-2         11       1700000050
s-1         10       1700000100
(3 rows)
```

`UPDATE`, `DELETE`, `TRUNCATE` and the three `ALTER TABLE` column changes work.

```sql
UPDATE session_cache SET last_seen = 1700000999 WHERE session_id = 's-2';
DELETE FROM session_cache WHERE session_id = 's-1' AND last_seen = 1700000000;
ALTER TABLE session_cache ADD COLUMN country String;
SELECT * FROM session_cache ORDER BY last_seen;
```

```result
session_id  user_id  last_seen   country
----------  -------  ----------  -------
s-1         10       1700000100
s-2         11       1700000999
(2 rows)
```

A column added to a table that already has rows reads as the type's default (`0` for numbers, the empty string for
`String`) in the old rows.

```sql
ALTER TABLE session_cache MODIFY COLUMN user_id String;
ALTER TABLE session_cache DROP COLUMN country;
SELECT session_id, user_id FROM session_cache ORDER BY session_id;
```

```result
session_id  user_id
----------  -------
s-1         10
s-2         11
(2 rows)
```

```sql
TRUNCATE TABLE session_cache;
SELECT COUNT(*) AS remaining FROM session_cache;
```

```result
remaining
---------
0
(1 row)
```

## Behaviour {#behaviour}

- **Storage.** The data lives in memory only. `SHOW CREATE TABLE` still reports `ENGINE = Memory`. Memory use grows
  with the data; there is no limit setting and no spill to disk.
- **Restart.** After a restart the table definition and its rows are gone. A database that you created with
  `CREATE DATABASE` is still there after a restart, without its Memory tables.
- **Order.** `SELECT` without `ORDER BY` returns rows in insertion order. `UPDATE` and `DELETE` keep the order of
  the remaining rows.
- **No key.** Nothing is unique. Inserting the same row twice stores it twice.
- **Time travel and maintenance statements.** `AS OF`, `CHECK TABLE`, `SHOW VERSIONS` and `RESTORE TABLE` work on
  [Part](/docs/sql-reference/table-engines) tables only.
- **Materialized views.** A materialized view keeps its result in a Memory table of its own.

:::warning[Name every column in an INSERT column list]
On a Memory table (and on a File table), `INSERT INTO t (a, b) VALUES ...` that leaves out a column of the table
stores columns of different lengths. The statement reports `OK`, but every later `SELECT` on the table fails with
`Block::add_column: column '<name>' size 0 does not match block row count 1`. On a Memory table the next
insert fails as well (`Block::get_column: column '<name>' not found`). `TRUNCATE TABLE` empties the table so that it
can be used again. Insert all columns, or use the Part, Row or LSM
engine, which fill missing columns with the type's default.
:::

## Errors {#errors}

A Memory table has no storage unit:

```sql error="requires a disk-backed engine"
CREATE TABLE scratch (id Int64) ENGINE = Memory STORAGE_UNIT su_default;
```

Time travel is a Part feature:

```sql error="AS OF can only be used with an ENGINE = Part table"
CREATE TABLE scratch (id Int64) ENGINE = Memory;
SELECT * FROM scratch AS OF VERSION 1;
```

## See also {#see-also}

- [Comparison of the engines](/docs/sql-reference/table-engines)
- [Durability](/docs/sql-reference/table-engines)
- [Choosing an engine](/docs/sql-reference/table-engines)
