---
title: "EXISTS and semi-joins"
sidebar_label: "EXISTS"
sidebar_position: 14
description: "EXISTS and NOT EXISTS subqueries, and which shapes are evaluated as a hash semi-join instead of once per row."
doc_type: reference
---

`EXISTS (<select>)` is true when the subquery returns at least one row. `NOT EXISTS` is its negation. The usual use
is a correlated test: "does this customer have an order?".

## Syntax {#syntax}

```syntax
[NOT] EXISTS (<select>)
```

`EXISTS` is an expression. It works in `WHERE`, in the select list (where it returns 1 or 0) and combined with
`AND`, `OR` and `NOT`. The select list of the subquery does not matter; `SELECT 1` is the usual choice.

## Examples {#examples}

```sql
CREATE DATABASE docs_exists;
USE docs_exists;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) ORDER BY c.id;
```

```result
name
----
Ada
Bo
Cy
(3 rows)
```

`NOT EXISTS` finds customers with no match:

```sql
SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) ORDER BY c.id;
```

```result
name
----
Di
Ed
(2 rows)
```

Extra conditions on the inner table narrow what counts as a match:

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'paid' AND o.amount > 100) ORDER BY c.id;
```

```result
name
----
Ada
Cy
(2 rows)
```

`EXISTS` in the select list returns 1 or 0:

```sql
SELECT c.name, EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) AS has_orders FROM customers c ORDER BY c.id;
```

```result
name  has_orders
----  ----------
Ada   1
Bo    1
Cy    1
Di    0
Ed    0
(5 rows)
```

`EXISTS` combined with another condition:

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) AND c.segment = 'smb' ORDER BY c.id;
```

```result
name
----
Bo
Cy
(2 rows)
```

An uncorrelated `EXISTS` does not read the outer row. It has one answer for the whole query:

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.amount > 1000) ORDER BY c.id;
```

```result
name
----
(0 rows)
```

## Behaviour {#behaviour}

### Two ways to evaluate {#paths}

The answer of `EXISTS` never depends on how it is evaluated. There are two paths:

- **Semi-join (fast path).** The subquery is run once against its own table and the matching keys are collected
  in a hash set. Each outer row is then one lookup. The cost is the size of the inner table plus the number of outer
  rows.
- **General path.** The subquery is run once for each outer row, so the cost grows with
  `outer rows x inner rows`. This is used for every shape that is not listed below.

The server picks the path for you, and a statement cannot tell which was used (`EXPLAIN` returns no plan; see
[EXPLAIN](/docs/sql-reference/statements)). Write the shape that suits the fast path when the outer table or
the inner table is large.

### Shapes that take the fast path {#fast-path}

All of these must hold:

1. The subquery is a plain `SELECT` over **one table** (a real table, with an optional alias), with a `WHERE`.
2. It has no `JOIN`, `GROUP BY`, `HAVING`, `LIMIT`, `UNION`/`INTERSECT`/`EXCEPT`, aggregate or window function in its
   select list, `WINDOW`, or `AS OF`.
3. Its source is not a view, a stream, a `WITH` name, a derived table or a connector.
4. The `WHERE` is a conjunction (conditions joined by `AND`) with **at least one equality between a column of the
   inner table and a column of the outer query**, such as `o.customer_id = c.id`.
5. Every other conjunct reads **only inner columns**, literals, operators and plain scalar functions
   (`o.status = 'paid'`, `o.amount > 100`, `upper(o.status) = 'OPEN'`, `o.id IN (1, 4)`).

Several key equalities (`o.a = c.a AND o.b = c.b`) are allowed. A `NULL` key matches nothing, as in a join.

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND upper(o.status) = 'OPEN' AND o.id IN (4, 5)) ORDER BY c.id;
```

```result
name
----
Cy
(1 row)
```

### Shapes that use the general path {#general-path}

Each of these is evaluated per outer row. The answers are the same as the fast path would give.

| Shape | Example condition in the subquery |
|---|---|
| A conjunct that mixes inner and outer columns | `o.customer_id = c.id AND o.qty = c.id` |
| No equality between inner and outer | `o.customer_id < c.id` |
| `OR` at the top of the `WHERE` | `o.customer_id = c.id OR o.qty > 4` |
| Another subquery in the `WHERE` | `o.amount > (SELECT avg(amount) FROM orders)` |
| A join, `GROUP BY`, `HAVING` or `LIMIT` in the subquery | `FROM orders o JOIN customers d ON ...` |
| A view, stream, `WITH` name or derived table as the source | `FROM paid_orders p WHERE p.customer_id = c.id` |
| No `WHERE` | `SELECT 1 FROM orders` |

A correlated subquery with a mixed conjunct:

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.qty = c.id) ORDER BY c.id;
```

```result
name
----
Ada
(1 row)
```

An inequality that is correlated:

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id < c.id) ORDER BY c.id;
```

```result
name
----
Bo
Cy
Di
Ed
(4 rows)
```

An `OR`, where one branch is true for every customer:

```sql
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id OR o.qty > 4) ORDER BY c.id;
```

```result
name
----
Ada
Bo
Cy
Di
Ed
(5 rows)
```

A view as the source:

```sql
CREATE VIEW paid_orders AS SELECT * FROM orders WHERE status = 'paid';
SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM paid_orders p WHERE p.customer_id = c.id) ORDER BY c.id;
```

```result
name
----
Ada
Cy
(2 rows)
```

### Name resolution {#names}

Inside the subquery, a column that exists in the inner table is read from the inner table, even without a qualifier.
When the inner table has an alias, its original table name is no longer visible inside the subquery, so
`orders.x` then means an outer column. Qualify every column in a correlated subquery to keep the meaning clear.

## See also {#see-also}

- [Subqueries](/docs/sql-reference/statements/select/subqueries)
- [JOIN](/docs/sql-reference/statements/select/joins), for the anti-join with `LEFT JOIN ... IS NULL`
