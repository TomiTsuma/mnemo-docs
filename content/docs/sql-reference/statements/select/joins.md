---
title: "JOIN"
sidebar_label: "JOIN"
sidebar_position: 5
description: "INNER, LEFT and RIGHT joins with an ON condition, and the join forms that are not supported."
doc_type: reference
---

A join combines each row of the `FROM` source with the rows of another table, view, derived table or `WITH` name
that satisfy an `ON` condition.

## Syntax {#syntax}

```syntax
FROM <source> [<alias>]
  { [INNER] JOIN | LEFT JOIN | RIGHT JOIN } <right> [[AS] <alias>] ON <condition>
  [ { [INNER] JOIN | LEFT JOIN | RIGHT JOIN } <right> [[AS] <alias>] ON <condition> ... ]

<right> ::= [<database>.]<table> | <view> | <cte_name> | (<select>)
```

| Form | Rows returned |
|---|---|
| `JOIN`, `INNER JOIN` | Pairs for which `ON` is true. |
| `LEFT JOIN` | Every row of the left side. A row with no match gets `NULL` in all right-side columns. |
| `RIGHT JOIN` | Every row of the right side. A row with no match gets `NULL` in all left-side columns. |

`ON` is required for every join. A derived table on the right must have an alias.

Any number of joins can follow one `FROM`. They are applied left to right: the second join combines the result of
the first join with its right-hand source.

## Examples {#examples}

```sql
CREATE DATABASE docs_joins;
USE docs_joins;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT c.name, o.id AS order_id, o.amount FROM customers c JOIN orders o ON c.id = o.customer_id ORDER BY o.id;
```

```result
name  order_id  amount
----  --------  ------
Ada   1         120.5
Ada   2         80
Bo    3         15.25
Cy    4         300
Cy    5         20
(5 rows)
```

A `LEFT JOIN` keeps the customers without orders. The missing side is `NULL`:

```sql
SELECT c.name, o.id AS order_id FROM customers c LEFT JOIN orders o ON c.id = o.customer_id ORDER BY c.id, o.id;
```

```result
name  order_id
----  --------
Ada   1
Ada   2
Bo    3
Cy    4
Cy    5
Di    NULL
Ed    NULL
(7 rows)
```

A `RIGHT JOIN` keeps the orders of unknown customers (customer 9 does not exist):

```sql
SELECT c.name, o.id AS order_id FROM customers c RIGHT JOIN orders o ON c.id = o.customer_id ORDER BY o.id;
```

```result
name  order_id
----  --------
Ada   1
Ada   2
Bo    3
Cy    4
Cy    5
NULL  6
(6 rows)
```

Finding rows with no match, the anti-join pattern:

```sql
SELECT c.name FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL ORDER BY c.id;
```

```result
name
----
Di
Ed
(2 rows)
```

`ON` can hold more than one condition. A condition on the right table in `ON` of a `LEFT JOIN` limits which orders
match, and the customer is still returned. The same condition in `WHERE` removes the customer:

```sql
SELECT c.name, o.amount FROM customers c LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'paid' ORDER BY c.id, o.id;
```

```result
name  amount
----  ------
Ada   120.5
Ada   80
Bo    NULL
Cy    300
Di    NULL
Ed    NULL
(6 rows)
```

```sql
SELECT c.name, o.amount FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.status = 'paid' ORDER BY c.id, o.id;
```

```result
name  amount
----  ------
Ada   120.5
Ada   80
Cy    300
(3 rows)
```

Several joins, with a derived table on the right:

```sql
SELECT c.name, o.status, p.n
FROM customers c
JOIN orders o ON c.id = o.customer_id
JOIN (SELECT customer_id, count(*) AS n FROM orders GROUP BY customer_id) p ON p.customer_id = c.id
ORDER BY o.id;
```

```result
name  status    n
----  --------  -
Ada   paid      2
Ada   paid      2
Bo    refunded  1
Cy    paid      2
Cy    open      2
(5 rows)
```

The condition does not have to be an equality. A non-equality, an `OR`, or any boolean expression is accepted:

```sql
SELECT c.name, o.id AS order_id FROM customers c JOIN orders o ON c.id < o.customer_id AND o.id < 5 ORDER BY c.id, o.id;
```

```result
name  order_id
----  --------
Ada   3
Ada   4
Bo    4
(3 rows)
```

## Behaviour {#behaviour}

- **Order of evaluation.** All joins run first, then `WHERE`, then grouping. A `WHERE` condition cannot shrink the
  work done by a join; it filters the joined rows.
- **Equality conditions are fast.** When the `ON` condition holds an equality between a column of each side, the
  right side is hashed and each left row looks up its candidates. Whatever else is in `ON` is checked on those
  candidates. A condition with no usable equality compares every left row with every right row.
- **`NULL` never matches** in an equality. A `NULL` key on either side joins to nothing, so `LEFT JOIN` returns it
  with `NULL`s on the other side.
- **Column names.** In a query with a join, every source column is qualified internally, so
  `SELECT *` returns `alias.column` names. A selected `c.name` is named `name`. Use `AS` to give two same-named
  columns (`c.id`, `o.id`) distinct names.
- **Unqualified column that exists on both sides.** It is not an error: the name resolves to the column of the last
  joined table. `SELECT id FROM customers c JOIN orders o ON ...` returns `o.id`. Always qualify such a column.
- **`ORDER BY` with a qualified name** of a column that is not selected. If a column of the same bare name is selected
  from another table, the sort uses that selected column; see [ORDER BY](/docs/sql-reference/statements/select/order-by#qualified).
- **Self joins.** Give each side its own alias.
- **Row limit.** A join that produces more than `MNEMO_MAX_JOIN_ROWS` rows (default 50,000,000) is cancelled. See
  [Errors and limits](/docs/reference/limits#limits).
- **Cancellation.** A join also stops at the query timeout.
- **Sources.** A join can read a table, a view, a `WITH` name, a derived table and a table of another database
  (`JOIN other_db.t x ON ...`, with an alias). A join cannot read `CONNECTOR ...` or `AS OF ...` directly; wrap
  them in a derived table. A connector or a stream can be the first (`FROM`) source.

## Limitations {#limitations}

These forms are not part of the grammar and fail with a syntax error:

| Form | Alternative |
|---|---|
| `FULL JOIN`, `FULL OUTER JOIN` | `UNION ALL` of a `LEFT JOIN` and the unmatched rows of a `RIGHT JOIN` (`WHERE left.key IS NULL`). |
| `CROSS JOIN`, `FROM a, b` | `JOIN ... ON 1 = 1`. |
| `JOIN ... USING (col)` | `JOIN ... ON a.col = b.col`. |
| `NATURAL JOIN` | `ON` with the columns written out. |
| `LEFT OUTER JOIN`, `RIGHT OUTER JOIN` | `LEFT JOIN`, `RIGHT JOIN`. |
| `JOIN` without `ON` | Always write `ON`. |

## Errors {#errors}

```sql error="expected ON after JOIN"
SELECT c.name FROM customers c JOIN orders o USING (id);
```

```sql error="unexpected token 'CROSS'"
SELECT c.name FROM customers c CROSS JOIN orders o;
```

```sql error="unexpected token 'FULL'"
SELECT c.name FROM customers c FULL JOIN orders o ON c.id = o.customer_id;
```

```sql error="expected ON after JOIN"
SELECT c.name FROM customers c LEFT OUTER JOIN orders o ON c.id = o.customer_id;
```

```sql error="Unknown table: nope"
SELECT c.name FROM customers c JOIN nope o ON c.id = o.customer_id;
```

```sql error="Unknown column: o.nope"
SELECT c.name FROM customers c JOIN orders o ON c.id = o.nope;
```

## See also {#see-also}

- [Subqueries and EXISTS](/docs/sql-reference/statements/select/exists-and-semi-joins), which avoid a join to test existence
- [Set operations](/docs/sql-reference/statements/select/set-operations)
- [Errors and limits](/docs/reference/limits#limits)
