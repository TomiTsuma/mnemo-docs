---
title: "CREATE, ALTER, TRUNCATE and DROP TABLE"
sidebar_label: "Tables"
sidebar_position: 5
description: "Define a table, change its columns, empty it and remove it."
doc_type: reference
---

`DROP TABLE`, `ALTER TABLE`, `TRUNCATE TABLE` and `DESCRIBE` accept `database.table`. The statement runs in that
database and the current database is unchanged.

## CREATE TABLE {#create-table}

```syntax
CREATE TABLE [IF NOT EXISTS] <table> (<column> <type> [, ...])
    [ENGINE = {Memory | File | Part | Row | LSM | TimeSeries | Dictionary}]
    [STORAGE_UNIT <unit>] [REPLICA_GROUP <group>]
```

See [data types](/docs/sql-reference/data-types) and [table engines](/docs/sql-reference/table-engines). Use
`ENGINE = Part` for data you want to keep and query.

```sql
CREATE DATABASE docs_tables;
USE docs_tables;
CREATE TABLE readings (id Int64, sensor String, value Float64) ENGINE = Part;
INSERT INTO readings VALUES (1, 'a', 1.5), (2, 'b', 2.5);
DESCRIBE TABLE readings;
```

```result
name    type
------  -------
id      Int64
sensor  String
value   Float64
(3 rows)
```

```sql error
CREATE TABLE readings (id Int64) ENGINE = Part;
```

```result
Error: Exception: Table already exists: readings
```

## ALTER TABLE {#alter-table}

```syntax
ALTER TABLE <table> ADD COLUMN <column> <type>
ALTER TABLE <table> DROP COLUMN <column>
ALTER TABLE <table> MODIFY COLUMN <column> <type>
```

`MODIFY COLUMN` converts the stored values with the checks `INSERT` makes. Every value is converted first: if one
does not fit, nothing changes. A `Date` or `DateTime` converted to `String` gives its text.

```sql
ALTER TABLE readings ADD COLUMN note String;
ALTER TABLE readings MODIFY COLUMN id String;
SELECT id, sensor, value, note FROM readings ORDER BY id;
```

```result
id  sensor  value  note
--  ------  -----  ----
1   a       1.5
2   b       2.5
(2 rows)
```

```sql error
ALTER TABLE readings MODIFY COLUMN sensor Int64;
```

```result
Error: Execution error: INSERT ... SELECT: cannot convert value 'a' to column type Int64
```

## TRUNCATE TABLE {#truncate-table}

```syntax
TRUNCATE TABLE <table>
```

```sql
TRUNCATE TABLE readings;
SELECT COUNT(*) AS n FROM readings;
```

```result
n
-
0
(1 row)
```

## DROP TABLE {#drop-table}

```syntax
DROP TABLE [IF EXISTS] <table>
```

The statement is refused with a dependency conflict (HTTP `409`) while a metric in the same database, or a feature
set, reads the table. Drop the dependent object first.

```sql
CREATE METRIC reading_total AS SUM(value) FROM readings;
```

```sql error
DROP TABLE readings;
```

```result
Error: Exception: Cannot drop table readings: metric reading_total reads it. Drop the metric first.
```

```sql
DROP METRIC reading_total;
DROP TABLE readings;
DROP TABLE IF EXISTS readings;
```
