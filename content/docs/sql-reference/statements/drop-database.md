---
title: "DROP DATABASE"
sidebar_label: "DROP DATABASE"
sidebar_position: 20
description: "Remove a database together with its tables, views and the data files of its tables."
doc_type: reference
---

`DROP DATABASE` removes a database and everything stored in it. It is irreversible: the data files of its tables are deleted.

## Syntax {#syntax}

```syntax
DROP DATABASE [IF EXISTS] <name>
```

| Part | Required | Meaning |
|---|---|---|
| `IF EXISTS` | optional | Succeed without doing anything when the database does not exist. |
| `<name>` | required | The database to remove. |

## Examples {#examples}

Drop a database that holds a table and a view:

```sql
CREATE DATABASE docs_old;
USE docs_old;
CREATE TABLE events (id Int32, kind String);
INSERT INTO events VALUES (1, 'signup');
CREATE VIEW signups AS SELECT id FROM events WHERE kind = 'signup';
DROP DATABASE docs_old;
SHOW DATABASES;
```

```result
databases
---------
(0 rows)
```

`IF EXISTS` makes the statement safe to repeat:

```sql
DROP DATABASE IF EXISTS docs_old;
DROP DATABASE IF EXISTS docs_never_created;
```

## Behaviour {#behaviour}

What a drop removes and what it leaves:

| Object | Effect of `DROP DATABASE` |
|---|---|
| Tables of every engine | Dropped. Their data files, and the storage unit, shard group and replica group references they hold, are released. A `Memory` table is simply discarded. |
| Views and materialized views | Dropped with the database. |
| Metrics | **Not dropped.** A metric stays in the catalog with its `source` naming a table that no longer exists. |
| Feature sets | **Not dropped.** The feature set keeps its `source_table`. |
| Models, pipelines, connectors, streams, users, roles | Not affected: these are server-wide objects, not objects of a database. |

:::warning[A database drop does not check dependencies]
[`DROP TABLE`](/docs/sql-reference/statements/tables#drop-table) refuses to remove a table that a metric or feature set reads.
`DROP DATABASE` does not: it drops the tables anyway and leaves the metric or feature set pointing at nothing. Drop
the metrics and feature sets that read from the database first, or expect them to fail afterwards.
:::

- **The current database.** `USE` is remembered per credential (see [USE](/docs/sql-reference/statements/use)) and
  by name. The credential that runs `DROP DATABASE` on its own current database is left in a database called
  `default`, which does not exist, so its next `CREATE TABLE` fails with `Unknown database: default` until it runs
  `USE`. Another credential whose current database was the dropped one keeps the dropped name: `SHOW TABLES` returns
  no rows and `CREATE TABLE` fails with `Unknown database: <name>`. If a database of that name is created again,
  that credential is back in it without running `USE`.
- **Persistence.** The drop is written to the DDL journal and the table directories are removed from the data
  directory, so the database stays gone after a restart.
- **There is no `CASCADE` or `RESTRICT` keyword.** The statement always behaves as the table above describes.
- **It runs under the execution lock** like every statement, so no other statement runs while it is executing.

## Errors {#errors}

```sql error="Unknown database: docs_missing"
DROP DATABASE docs_missing;
```

The HTTP status is 404. A statement that runs after the current database was dropped, in the same session, fails with:

```sql error="Unknown database: default"
CREATE DATABASE docs_tmp;
USE docs_tmp;
DROP DATABASE docs_tmp;
CREATE TABLE t (a Int32);
```

## See also {#see-also}

- [CREATE DATABASE](/docs/sql-reference/statements/create-database)
- [DROP TABLE](/docs/sql-reference/statements/tables#drop-table)
- [USE](/docs/sql-reference/statements/use)
