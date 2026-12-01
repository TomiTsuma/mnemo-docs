---
title: "DISTINCT"
sidebar_label: "DISTINCT"
sidebar_position: 11
description: "Remove duplicate rows from a SELECT result, and count distinct values inside aggregates."
doc_type: reference
---

`SELECT DISTINCT` returns each distinct row of the select list once.

## Syntax {#syntax}

```syntax
SELECT DISTINCT <item> [, <item> ...] FROM ...
```

Two rows are duplicates when every select-list value is equal. The first occurrence is kept. `NULL`s are equal to
each other for this purpose.

`DISTINCT` also appears inside an aggregate: `count(DISTINCT <expr>)` and `sum(DISTINCT <expr>)`.

## Examples {#examples}

```sql
CREATE DATABASE docs_distinct;
USE docs_distinct;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT DISTINCT segment FROM customers ORDER BY segment;
```

```result
segment
----------
enterprise
free
smb
(3 rows)
```

Over several columns, a pair counts once:

```sql
SELECT DISTINCT customer_id, status FROM orders ORDER BY customer_id, status;
```

```result
customer_id  status
-----------  --------
1            paid
2            refunded
3            open
3            paid
9            paid
(5 rows)
```

`DISTINCT` and `LIMIT`. The sort and the limit apply after duplicates are removed:

```sql
SELECT DISTINCT status FROM orders ORDER BY status DESC LIMIT 2;
```

```result
status
--------
refunded
paid
(2 rows)
```

Distinct values inside an aggregate:

```sql
SELECT count(*) AS orders, count(DISTINCT customer_id) AS buyers, sum(DISTINCT qty) AS qty_kinds_total FROM orders;
```

```result
orders  buyers  qty_kinds_total
------  ------  ---------------
6       4       11
(1 row)
```

## Behaviour {#behaviour}

- **`NULL`s collapse.** A `LEFT JOIN` that produces many `NULL` keys gives one `NULL` row under `DISTINCT`.
- **Order.** Without `ORDER BY`, the distinct rows come back in order of first appearance. Add `ORDER BY` when the
  order matters.
- **`ORDER BY` and `DISTINCT`.** The sort keys must be in the select list, by name, alias or position. Sorting by a
  column that is not selected is an error, because the rows no longer correspond to the source rows.
- **With `GROUP BY`.** `SELECT DISTINCT count(*) ... GROUP BY ...` removes duplicates among the grouped rows.
- **Set operations.** `UNION` and `UNION DISTINCT` already remove duplicates. See
  [Set operations](/docs/sql-reference/statements/select/set-operations).

## Limitations {#limitations}

- `SELECT ALL` is not accepted.
- `DISTINCT ON (...)` is not supported.

## Errors {#errors}

```sql error="Unknown column in ORDER BY: id"
SELECT DISTINCT segment FROM customers ORDER BY id;
```

```sql error="unexpected token 'ALL'"
SELECT ALL segment FROM customers;
```

```sql error="unexpected token 'ON'"
SELECT DISTINCT ON (segment) segment, name FROM customers;
```

## See also {#see-also}

- [GROUP BY](/docs/sql-reference/statements/select/group-by)
- [Set operations](/docs/sql-reference/statements/select/set-operations)
