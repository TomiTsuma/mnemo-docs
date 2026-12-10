---
title: "DESCRIBE TABLE"
sidebar_label: "DESCRIBE TABLE"
sidebar_position: 50
description: "List the columns of a table and their types."
doc_type: reference
---

`DESCRIBE` returns one row per column of a table, in the order the columns were defined: the column name and its type.

## Syntax {#syntax}

```syntax
DESCRIBE [TABLE] <table>
DESC [TABLE] <table>
```

| Part | Required | Meaning |
|---|---|---|
| `DESCRIBE` or `DESC` | required | The two keywords are the same. |
| `TABLE` | optional | Noise word. |
| `<table>` | required | A table of the current database. A `database.table` name is **not** accepted; run [`USE`](/docs/sql-reference/statements/use) first. |

The result has two columns, `name` and `type`. The type is the name of the type as stored (`Int32`, `String`, `Date`...), see
[data types](/docs/sql-reference/data-types).

## Examples {#examples}

```sql
CREATE DATABASE docs_describe;
USE docs_describe;
CREATE TABLE readings (sensor_id Int32, taken_at DateTime, value Float64, measure_unit String);
DESCRIBE readings;
```

```result
name          type
------------  --------
sensor_id     Int32
taken_at      DateTime
value         Float64
measure_unit  String
(4 rows)
```

`DESC` and `TABLE` are optional decoration:

```sql
DESC TABLE readings;
```

```result
name          type
------------  --------
sensor_id     Int32
taken_at      DateTime
value         Float64
measure_unit  String
(4 rows)
```

After an [`ALTER TABLE`](/docs/sql-reference/statements/tables#alter-table) the result shows the new schema:

```sql
ALTER TABLE readings ADD COLUMN site String;
ALTER TABLE readings MODIFY COLUMN sensor_id Int64;
ALTER TABLE readings DROP COLUMN measure_unit;
DESCRIBE readings;
```

```result
name       type
---------  --------
sensor_id  Int64
taken_at   DateTime
value      Float64
site       String
(4 rows)
```

## Behaviour {#behaviour}

- **A table that does not exist is not an error.** `DESCRIBE nope` returns an empty result with no rows, exactly like a
  table with no columns. Use [`SHOW TABLES`](/docs/sql-reference/statements/show-databases-and-tables) or
  [`SHOW CREATE TABLE`](/docs/sql-reference/statements/show-create-table) (which does fail on a missing table) when you must tell the
  two apart.
- The result holds the column name and type only. Defaults, nullability, the engine and the storage measure_unit are not shown;
  `SHOW CREATE TABLE` shows the engine.
- `DESCRIBE` also accepts a kind keyword for other objects (`DESCRIBE METRIC <name>`, `DESCRIBE KPI <name>`,
  `DESCRIBE VIEW <name>`...). These are documented with the objects they describe.

## Errors {#errors}

A table in another database can be named with its database:

```sql
CREATE DATABASE docs_q;
CREATE TABLE docs_q.readings (id Int64, value Float64);
DESCRIBE docs_q.readings;
```

```result
name   type
-----  -------
id     Int64
value  Float64
(2 rows)
```

A missing name is a syntax error:

```sql error="expected table name"
DESCRIBE;
```

## See also {#see-also}

- [SHOW CREATE TABLE](/docs/sql-reference/statements/show-create-table)
- [ALTER TABLE](/docs/sql-reference/statements/tables#alter-table)
- [CREATE TABLE](/docs/sql-reference/statements/tables#create-table)
