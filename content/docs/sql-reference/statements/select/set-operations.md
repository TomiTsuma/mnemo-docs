---
title: "UNION, INTERSECT and EXCEPT"
sidebar_label: "Set operations"
sidebar_position: 12
description: "Combine the results of several SELECT statements with UNION, UNION ALL, INTERSECT and EXCEPT."
doc_type: reference
---

A set operation combines the rows of two or more `SELECT` statements into one result.

## Syntax {#syntax}

```syntax
<select> { UNION [ALL | DISTINCT] | INTERSECT [DISTINCT] | EXCEPT [DISTINCT] } <select>
         [ { UNION [ALL | DISTINCT] | INTERSECT | EXCEPT } <select> ... ]
         [ORDER BY ...] [LIMIT ...]
```

| Operator | Result |
|---|---|
| `UNION`, `UNION DISTINCT` | All rows of both sides, duplicates removed. |
| `UNION ALL` | All rows of both sides, duplicates kept. |
| `INTERSECT`, `INTERSECT DISTINCT` | The distinct rows that appear on both sides. |
| `EXCEPT`, `EXCEPT DISTINCT` | The distinct rows of the left side that do not appear on the right. |

`INTERSECT ALL` and `EXCEPT ALL` are not supported.

## Examples {#examples}

```sql
CREATE DATABASE docs_setops;
USE docs_setops;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT id FROM customers WHERE id < 3 UNION SELECT id FROM customers WHERE id < 5 ORDER BY id;
```

```result
id
--
1
2
3
4
(4 rows)
```

`UNION ALL` keeps duplicates:

```sql
SELECT id FROM customers WHERE id < 3 UNION ALL SELECT id FROM customers WHERE id < 5 ORDER BY id;
```

```result
id
--
1
1
2
2
3
4
(6 rows)
```

Customers that have orders, and customers that have none:

```sql
SELECT id FROM customers INTERSECT SELECT customer_id FROM orders ORDER BY id;
```

```result
id
--
1
2
3
(3 rows)
```

```sql
SELECT id FROM customers EXCEPT SELECT customer_id FROM orders ORDER BY id;
```

```result
id
--
4
5
(2 rows)
```

Several operators in a row are applied left to right. Here `(A UNION ALL B) INTERSECT C` is evaluated:

```sql
SELECT id FROM customers WHERE id < 3 UNION ALL SELECT id FROM customers WHERE id < 3 INTERSECT SELECT id FROM customers WHERE id = 1;
```

```result
id
--
1
(1 row)
```

A set operation can be a derived table or the subquery of an `IN`:

```sql
SELECT u.id FROM (SELECT id FROM customers UNION SELECT customer_id FROM orders) u ORDER BY u.id;
```

```result
id
--
1
2
3
4
5
9
(6 rows)
```

## Behaviour {#behaviour}

- **Same width.** Every `SELECT` must return the same number of columns.
- **Names.** The result takes the column names of the first `SELECT`.
- **Types are not checked.** The columns are matched by position, and a column can mix numbers and text
  (`SELECT 1 AS a UNION ALL SELECT 'x'` returns `1` and `x`). Equal numbers compare equal across integer and
  decimal forms (`SELECT 1 UNION SELECT 1.0` returns one row).
- **`NULL`s are equal** to each other in `UNION`, `INTERSECT` and `EXCEPT`, so `NULL` rows collapse into one.
- **No precedence.** In SQL, `INTERSECT` usually binds tighter than `UNION`. Here the operators run strictly left to
  right, so a chain is read as `((A op B) op C)`. There are no parentheses around a `SELECT` to change that.
- **Order of rows.** `UNION` and `UNION ALL` return the left rows first, then the right rows, and `UNION` keeps the
  first occurrence of a duplicate. Without `ORDER BY` this order is not a guarantee.
- **Inside other clauses.** A set operation works as a derived table in `FROM` and in the subquery of `IN`.
  It cannot be wrapped in parentheses at the top level.

### ORDER BY and LIMIT {#order-and-limit}

One `ORDER BY` and one `LIMIT` after the last `SELECT` apply to the whole combined result. Their keys are the column
names (or aliases, or positions) of the first `SELECT`.

An `ORDER BY` or `LIMIT` written on an earlier `SELECT` of the chain is **silently dropped**:
`SELECT id FROM t LIMIT 2 UNION ALL SELECT id FROM u LIMIT 4` returns four rows. To limit or sort one side, put it in
a derived table.

## Errors {#errors}

```sql error="Each query in a UNION/INTERSECT/EXCEPT must return the same number of columns (2 vs 1)"
SELECT id, name FROM customers UNION SELECT id FROM orders;
```

```sql error="INTERSECT ALL is not supported"
SELECT id FROM customers INTERSECT ALL SELECT customer_id FROM orders;
```

```sql error="EXCEPT ALL is not supported"
SELECT id FROM customers EXCEPT ALL SELECT customer_id FROM orders;
```

A key that is not a column of the first `SELECT`:

```sql error="Unknown column in ORDER BY: customer_id"
SELECT id AS k FROM customers UNION ALL SELECT customer_id FROM orders ORDER BY customer_id;
```

```sql error="unexpected token '('"
(SELECT id FROM customers) UNION (SELECT id FROM customers);
```

## See also {#see-also}

- [DISTINCT](/docs/sql-reference/statements/select/distinct)
- [ORDER BY](/docs/sql-reference/statements/select/order-by)
- [LIMIT and OFFSET](/docs/sql-reference/statements/select/limit-offset)
