---
title: "Subqueries"
sidebar_label: "Subqueries"
sidebar_position: 13
description: "Scalar, IN and correlated subqueries, and what each returns for no rows or many rows."
doc_type: reference
---

A subquery is a `SELECT` in parentheses inside another statement. It can stand in for a value (scalar), for a set of
values (`IN`), for a test (`EXISTS`) or for a table (in `FROM` or `JOIN`).

## Syntax {#syntax}

```syntax
(<select>)                              -- scalar: wherever an expression is allowed
<expr> [NOT] IN (<select>)              -- membership in the first column of the result
[NOT] EXISTS (<select>)                 -- see the EXISTS page
FROM (<select>) [AS] <alias>            -- derived table
JOIN (<select>) [AS] <alias> ON <cond>
```

| Kind | Where | Returns |
|---|---|---|
| Scalar | Select list, `WHERE`, `HAVING`, `ON`, operands | One value: the first column of the first row. |
| `IN` | `WHERE`, `HAVING`, `ON` | True when the value equals a value of the first column. |
| `EXISTS` | `WHERE`, select list | True when the subquery returns a row. See [EXISTS](/docs/sql-reference/statements/select/exists-and-semi-joins). |
| Derived table | `FROM`, `JOIN` | A table. An alias is required. |

A subquery is **correlated** when it reads a column of the outer query. It is then evaluated for each outer row.
An uncorrelated subquery gives the same answer for every row and is evaluated once.

## Examples {#examples}

```sql
CREATE DATABASE docs_subq;
USE docs_subq;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT name, (SELECT max(amount) FROM orders) AS biggest_order FROM customers ORDER BY id LIMIT 2;
```

```result
name  biggest_order
----  -------------
Ada   300
Bo    300
(2 rows)
```

A scalar subquery in a comparison:

```sql
SELECT id, amount FROM orders WHERE amount > (SELECT avg(amount) FROM orders) ORDER BY id;
```

```result
id  amount
--  ------
1   120.5
4   300
(2 rows)
```

`IN` and `NOT IN` with a subquery:

```sql
SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders) ORDER BY id;
```

```result
name
----
Ada
Bo
Cy
(3 rows)
```

```sql
SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders) ORDER BY id;
```

```result
name
----
Di
Ed
(2 rows)
```

A correlated scalar subquery in the select list: it reads `c.id` from the outer query.

```sql
SELECT c.name, (SELECT count(*) FROM orders o WHERE o.customer_id = c.id) AS n_orders FROM customers c ORDER BY c.id;
```

```result
name  n_orders
----  --------
Ada   2
Bo    1
Cy    2
Di    0
Ed    0
(5 rows)
```

A correlated scalar subquery in `WHERE`:

```sql
SELECT c.name FROM customers c WHERE (SELECT sum(o.amount) FROM orders o WHERE o.customer_id = c.id) > 100 ORDER BY c.id;
```

```result
name
----
Ada
Cy
(2 rows)
```

A subquery can use `ORDER BY` and `LIMIT`, and subqueries nest:

```sql
SELECT name FROM customers WHERE id = (SELECT customer_id FROM orders ORDER BY amount DESC LIMIT 1);
```

```result
name
----
Cy
(1 row)
```

```sql
SELECT id FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE customer_id IN (SELECT id FROM customers WHERE segment = 'smb')) ORDER BY id;
```

```result
id
--
2
3
(2 rows)
```

## Behaviour {#behaviour}

### Scalar subqueries {#scalar}

- **More than one row is not an error.** The first row (in the subquery's own order) is used and the rest are
  ignored. `WHERE id = (SELECT customer_id FROM orders)` compares with the first order's customer. Add `ORDER BY` and
  `LIMIT 1`, or an aggregate, to say which row you mean.
- **More than one column is not an error** either: the first column is used.
- **No rows.** An aggregate such as `max` gives `NULL` (and `count` gives 0). A subquery with no aggregate that
  returns no rows gives **0**, not `NULL`, even for a text column:

```sql
SELECT c.name, (SELECT o.amount FROM orders o WHERE o.customer_id = c.id ORDER BY o.amount DESC LIMIT 1) AS best_order FROM customers c ORDER BY c.id;
```

```result
name  best_order
----  ----------
Ada   120.5
Bo    15.25
Cy    300
Di    0
Ed    0
(5 rows)
```

Customers `Di` and `Ed` have no orders, and show `0`. Use an aggregate (`max(o.amount)`) to get `NULL`.

### IN {#in}

- Only the first column of the subquery is compared. Extra columns are ignored.
- **`NULL` in a list.** With a list of literals, `x NOT IN (1, NULL)` follows the SQL rule: for an `x` that is not
  found the result is `NULL`, so the row is dropped. `x IN (1, NULL)` is true only when `x` is found.
- **`NULL` in a subquery.** A `NULL` returned by an `IN` subquery is **ignored**: `x NOT IN (SELECT ...)` is true for
  an `x` that is not among the non-`NULL` values, as in the example below. This differs from the list form and from
  standard SQL. Filter with `WHERE col IS NOT NULL` in the subquery if you want to be explicit.

```sql
SELECT count(*) AS rows_kept FROM customers WHERE 99 NOT IN (SELECT o.id FROM customers c LEFT JOIN orders o ON c.id = o.customer_id);
```

```result
rows_kept
---------
5
(1 row)
```

```sql
SELECT count(*) AS rows_kept FROM customers WHERE 99 NOT IN (1, NULL);
```

```result
rows_kept
---------
0
(1 row)
```

- `IN` also accepts a list of literals: `id IN (1, 2, 5)`.
- `ANY`, `ALL` and `SOME` comparison forms (`id > ALL (SELECT ...)`) are not supported.

### Correlation {#correlation}

- A correlated subquery sees the columns of the outer query by their alias or table name (`c.id`).
- It can appear in the select list, in `WHERE`, in `HAVING` and in a join `ON`.
- A correlated subquery is slower than the equivalent join on large tables, because it runs once per outer row.
  `EXISTS` has a fast path for common shapes; see [EXISTS and semi-joins](/docs/sql-reference/statements/select/exists-and-semi-joins).

### Derived tables {#derived}

A derived table is read in full before the outer query uses it. It needs an alias, and its columns are then named
`alias.column` for `SELECT *`. A derived table can hold `GROUP BY`, `LIMIT`, window functions and set operations. See
[FROM](/docs/sql-reference/statements/select/from).

## Errors {#errors}

```sql error="expected an alias after a derived table"
SELECT n FROM (SELECT count(*) AS n FROM orders);
```

```sql error="Unknown column: nope"
SELECT name FROM customers WHERE id IN (SELECT nope FROM orders);
```

```sql error="Unknown table: nope"
SELECT (SELECT max(id) FROM nope) AS m;
```

## See also {#see-also}

- [EXISTS and semi-joins](/docs/sql-reference/statements/select/exists-and-semi-joins)
- [WITH](/docs/sql-reference/statements/select/with)
- [JOIN](/docs/sql-reference/statements/select/joins)
