---
title: "NULL and default values"
sidebar_label: "NULL and defaults"
sidebar_position: 6
description: "Columns cannot be NULL and cannot declare a DEFAULT. How NULL still appears in results, and what a column holds when an INSERT omits it."
doc_type: reference
---

Mnemosyne has **no `Nullable` type**. A column always holds a value of its declared type, and `CREATE TABLE` has no
`NULL`, `NOT NULL` or `DEFAULT` clause. NULL still exists as a value of *expressions*: the literal `NULL`, the unmatched
side of an outer join, the aggregate of no rows, `nullif`, and a few more. This page lists where it can and cannot
appear.

## No Nullable type, no column constraints

```sql
CREATE DATABASE docs_null;
USE docs_null;
CREATE TABLE people (id Int32, nickname String);
DESCRIBE people;
```

```result
name      type
--------  ------
id        Int32
nickname  String
(2 rows)
```

`Nullable(...)`, `NOT NULL`, `NULL` and `DEFAULT` after a column type are all parse errors:

```sql error="in CREATE TABLE"
CREATE TABLE nullable_try (id Nullable(Int32));
```

```sql error="column 'NOT' has no type"
CREATE TABLE constrained (id Int32 NOT NULL);
```

```sql error="column 'DEFAULT' has no type"
CREATE TABLE defaulted (id Int32 DEFAULT 0);
```

## Inserting NULL

`INSERT ... VALUES` converts each value to the column type, and `NULL` is not a value of any type:

| Column type | `INSERT ... VALUES (NULL)` |
|---|---|
| `Int8` to `UInt64` | `Invalid <type> value: 'NULL'` |
| `Float32`, `Float64` | `Invalid Float64 value: 'NULL'` |
| `Date`, `DateTime` | `Invalid Date value: NULL` |
| `String`, `FixedString` | accepted, and stores the four-character text `NULL` |

```sql error="Invalid Float64 value: 'NULL'"
CREATE TABLE measures (id Int32, reading Float64);
INSERT INTO measures VALUES (1, NULL);
```

The `String` case is a silent trap: the stored text prints as `NULL`, but it is an ordinary string. `IS NULL` is false,
`= 'NULL'` is true, and `= NULL` is never true (it compares with NULL, which yields NULL).

```sql
INSERT INTO people VALUES (1, NULL), (2, 'Ana');
SELECT id, nickname, nickname IS NULL AS is_null, nickname = 'NULL' AS is_the_text FROM people ORDER BY id;
```

```result
id  nickname  is_null  is_the_text
--  --------  -------  -----------
1   NULL      0        1
2   Ana       0        0
(2 rows)
```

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

The default of a type is its zero value:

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

An `INSERT` without a column list must supply exactly one value per column; otherwise it fails with
`INSERT row 1 has 1 value(s) but 2 column(s) are targeted`.

## See also

- [Data types](/docs/sql-reference/data-types)
- [NULL handling in expressions](/docs/sql-reference/operators-and-expressions)
- [Table engines](/docs/sql-reference/table-engines)
