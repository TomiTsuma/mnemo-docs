---
title: "WHERE"
sidebar_label: "WHERE"
sidebar_position: 6
description: "Filter rows before grouping with a boolean condition."
doc_type: reference
---

`WHERE` keeps the rows for which a condition is true. It runs after the `FROM` source and every join, and before
`GROUP BY`.

## Syntax {#syntax}

```syntax
WHERE <condition>
```

| Part | Meaning |
|---|---|
| `<condition>` | An expression built from columns, literals, comparison operators, `AND`, `OR`, `NOT`, `IN`, `BETWEEN`, `LIKE`, `IS [NOT] NULL`, function calls, `EXISTS` and scalar or `IN` subqueries. |

The operators and functions are described in
[Operators and expressions](/docs/sql-reference/operators-and-expressions) and [Functions](/docs/sql-reference/functions).

## Examples {#examples}

```sql
CREATE DATABASE docs_where;
USE docs_where;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT id, amount FROM orders WHERE status = 'paid' AND amount >= 80 ORDER BY id;
```

```result
id  amount
--  ------
1   120.5
2   80
4   300
(3 rows)
```

`OR`, `NOT` and parentheses. `AND` binds tighter than `OR`:

```sql
SELECT id FROM orders WHERE (status = 'open' OR status = 'refunded') AND NOT qty > 3 ORDER BY id;
```

```result
id
--
3
5
(2 rows)
```

`IN` with a list, `BETWEEN` and `LIKE`:

```sql
SELECT name FROM customers WHERE country IN ('UK', 'DE') AND name LIKE '%y' OR id BETWEEN 4 AND 5 ORDER BY id;
```

```result
name
----
Cy
Di
Ed
(3 rows)
```

Dates compare with quoted date strings:

```sql
SELECT id, ordered_on FROM orders WHERE ordered_on >= '2026-02-01' AND ordered_on < '2026-03-01' ORDER BY id;
```

```result
id  ordered_on
--  ----------
3   2026-02-01
4   2026-02-11
(2 rows)
```

A `WHERE` condition can use an alias defined in the select list:

```sql
SELECT id, amount * qty AS line_total FROM orders WHERE line_total > 100 ORDER BY id;
```

```result
id  line_total
--  ----------
1   241
4   1500
(2 rows)
```

A condition can contain a subquery:

```sql
SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE amount > 100) ORDER BY id;
```

```result
name
----
Ada
Cy
(2 rows)
```

## Behaviour {#behaviour}

- **Three-valued logic.** A row is kept only when the condition is true. A comparison with `NULL` is not true, so
  the row is dropped; test for `NULL` with `IS NULL` and `IS NOT NULL`.
- **After joins.** `WHERE` filters the joined rows. On the right table of a `LEFT JOIN`, a `WHERE` condition on a
  right-side column removes the unmatched rows. Put the condition in `ON` to keep them. See
  [JOIN](/docs/sql-reference/statements/select/joins).
- **No aggregates and no window functions.** `WHERE` runs before grouping and before window functions. Use
  [HAVING](/docs/sql-reference/statements/select/having) for aggregates, or a derived table for window functions.
- **Aliases.** A select-list alias can be used in `WHERE`.
- **Type mixing.** A comparison between a string column and a number is false rather than an error.
  `WHERE name = 5` returns no rows.
- **An empty result** is zero rows, not an error.

## Errors {#errors}

```sql error="Aggregate function count is not allowed here"
SELECT segment FROM customers WHERE count(*) > 1 GROUP BY segment;
```

```sql error="Window function row_number is not allowed in this expression"
SELECT id FROM orders WHERE row_number() OVER (ORDER BY id) = 1;
```

```sql error="Unknown column: nope"
SELECT id FROM customers WHERE nope = 1;
```

```sql error="unexpected token"
SELECT id FROM customers WHERE;
```

## See also {#see-also}

- [HAVING](/docs/sql-reference/statements/select/having)
- [Subqueries](/docs/sql-reference/statements/select/subqueries)
- [Operators and expressions](/docs/sql-reference/operators-and-expressions)
