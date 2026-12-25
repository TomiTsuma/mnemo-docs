---
title: "NULL and default values"
sidebar_label: "NULL and defaults"
sidebar_position: 6
description: "Nullable columns, why other columns refuse NULL, the absence of NOT NULL and DEFAULT clauses, and what a column holds when an INSERT omits it."
doc_type: reference
---

A column holds NULL only if it is declared `Nullable(T)`. Every other column always holds a value of its type and
refuses `NULL`. `CREATE TABLE` has no `NOT NULL` or `DEFAULT` clause. NULL also exists as a value of *expressions*: the
literal `NULL`, the unmatched side of an outer join, the aggregate of no rows, `nullif`, and a few more. This page lists
where it can and cannot appear.

## Nullable columns {#nullable-columns}

`Nullable(T)` wraps any scalar type. Internally the column is stored as its values plus a hidden mask of which rows are
NULL, so a `Nullable` column costs one extra byte per row.

```sql
CREATE DATABASE docs_null;
USE docs_null;
CREATE TABLE people (id Int32, nickname Nullable(String)) ENGINE = Part;
DESCRIBE people;
```

```result
name      type
--------  ----------------
id        Int32
nickname  Nullable(String)
(2 rows)
```

`NOT NULL` and `DEFAULT` after a column type are parse errors:

```sql error="column 'NOT' has no type"
CREATE TABLE constrained (id Int32 NOT NULL);
```

```sql error="column DEFAULT expressions are not supported yet"
CREATE TABLE defaulted (id Int32 DEFAULT 0);
```

Limits of `Nullable`:

- `ALTER TABLE ... ADD COLUMN` and `MODIFY COLUMN` cannot add or change a `Nullable` column (existing rows would need a mask). Create the table with the column.
- A `Nullable` column cannot be the key of a [keyed table](/docs/reference/clickhouse-compatibility#keyed-tables), an `ON CONFLICT` target or a dictionary key.
- `ORDER BY` puts NULL first when ascending.

## Inserting NULL {#inserting-null}

`INSERT ... VALUES` stores NULL in a `Nullable` column. In any other column it is an error that names the fix:

```sql error="is not Nullable, so it cannot take NULL"
CREATE TABLE measures (id Int32, reading Float64);
INSERT INTO measures VALUES (1, NULL);
```

The keyword `NULL` is a NULL; the quoted string `'NULL'` is the four-character text. They are different values:

```sql
INSERT INTO people VALUES (1, NULL), (2, 'Ana'), (3, 'NULL');
SELECT id, nickname, nickname IS NULL AS is_null, nickname = 'NULL' AS is_the_text FROM people ORDER BY id;
```

```result
id  nickname  is_null  is_the_text
--  --------  -------  -----------
1   NULL      1        NULL
2   Ana       0        0
3   NULL      0        1
(3 rows)
```

`nickname = 'NULL'` is NULL for row 1: comparing with NULL yields NULL (the comparison column prints no match).

## Where NULL does appear

| Source | Example |
|---|---|
| the literal | `SELECT NULL` |
| the unmatched side of a `LEFT` or `RIGHT` join | `... LEFT JOIN ... ON ...` |
| aggregates over no rows (except `count`) | `SELECT sum(x) FROM t WHERE 1 = 0` is NULL, `count(*)` is 0 |
| `nullif(a, b)`, `CAST(NULL AS type)`, `CASE` without `ELSE` | |
| a comparison or arithmetic with a NULL operand | `NULL + 1`, `NULL = NULL` |

Such a value can be tested with `IS NULL`, replaced with `coalesce` or `ifnull`, and is ignored by `count(column)`,
`min`, `max`, `sum` and `avg`. See [NULL handling](/docs/sql-reference/operators-and-expressions) for
the three-valued logic. Infinity and not-a-number floats also print as `NULL` but are not SQL NULLs (see
[Floating-point types](/docs/sql-reference/data-types/floating-point#infinity-and-nan-print-as-null)).

```sql
CREATE TABLE orders (order_id Int32, customer String);
CREATE TABLE shipments (order_id Int32, carrier String);
INSERT INTO orders VALUES (1, 'Ana'), (2, 'Ben');
INSERT INTO shipments VALUES (1, 'DHL');
SELECT orders.order_id, carrier, carrier IS NULL AS not_shipped, coalesce(carrier, 'none') AS shown
FROM orders LEFT JOIN shipments ON orders.order_id = shipments.order_id
ORDER BY orders.order_id;
```

```result
order_id  carrier  not_shipped  shown
--------  -------  -----------  -----
1         DHL      0            DHL
2         NULL     1            none
(2 rows)
```

## Default values

The default of a non-`Nullable` type is its zero value:

| Type | Default |
|---|---|
| integers, floats | `0` |
| `String`, `FixedString` | the empty string |
| `Date` | `1970-01-01` |
| `DateTime` | `1970-01-01 00:00:00` |

A column gets its default in two cases: when `ALTER TABLE ... ADD COLUMN` adds it to a table that already has rows (the
existing rows read the default), and when an `INSERT` names only some of the columns. There is no way to choose another
default.

```sql
CREATE TABLE todo_items (id Int32, title String, due Date, done UInt8) ENGINE = Part;
INSERT INTO todo_items (id) VALUES (1);
ALTER TABLE todo_items ADD COLUMN priority Int32;
SELECT id, title, due, done, priority FROM todo_items;
```

```result
id  title  due         done  priority
--  -----  ----------  ----  --------
1          1970-01-01  0     0
(1 row)
```

:::warning[A column list that omits columns is only safe on some engines]
How an `INSERT INTO t (a) VALUES (...)` that leaves columns out behaves depends on the table engine. The engines
`Part`, `Row` and `LSM` fill the missing columns with the default. On `File` (the engine of a table created without
`ENGINE`), `Memory` and `Column` the statement succeeds but writes a short column, and every later read of the table
fails with `Block::add_column: column '<name>' size 0 does not match block row count <n>`. `TimeSeries` fails at the
`INSERT` with `Block::get_column: column '<name>' not found`. Name every column, or give the table `ENGINE = Part`.
:::

```sql error="does not match block row count"
CREATE TABLE broken (a Int32, b String);
INSERT INTO broken (a) VALUES (1);
SELECT * FROM broken;
```

On `Part`, a `Nullable` column that an `INSERT` omits is NULL, not the type's zero value:

```sql
CREATE TABLE partial (a Int32, b Nullable(String)) ENGINE = Part;
INSERT INTO partial (a) VALUES (1);
SELECT a, b, b IS NULL AS b_is_null FROM partial;
```

```result
a  b     b_is_null
-  ----  ---------
1  NULL  1
(1 row)
```

An `INSERT` without a column list must supply exactly one value per column; otherwise it fails with
`INSERT row 1 has 1 value(s) but 2 column(s) are targeted`.

## See also

- [Data types](/docs/sql-reference/data-types)
- [NULL handling in expressions](/docs/sql-reference/operators-and-expressions)
- [Table engines](/docs/sql-reference/table-engines)
