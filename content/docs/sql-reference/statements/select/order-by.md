---
title: "ORDER BY"
sidebar_label: "ORDER BY"
sidebar_position: 9
description: "Sort the result by several keys, by alias or position, with ASC and DESC, and how NULL and strings sort."
doc_type: reference
---

`ORDER BY` sorts the result. Without it the server returns rows in no promised order.

## Syntax {#syntax}

```syntax
ORDER BY <key> [ASC | DESC] [, <key> [ASC | DESC] ...]

<key> ::= <column> | <qualifier>.<column> | <select_alias> | <position>
```

| Part | Meaning |
|---|---|
| `<column>` | A column of the result, or of the `FROM` source. |
| `<qualifier>.<column>` | A column with its table alias, such as `c.segment`. |
| `<select_alias>` | An alias from the select list, including the alias of an aggregate. |
| `<position>` | A 1-based position in the select list, such as `ORDER BY 2`. |
| `ASC`, `DESC` | Ascending (the default) or descending, for each key separately. |

A key is a name or a position. An expression or a function call (`ORDER BY length(name)`, `ORDER BY id + 1`,
`ORDER BY count(*)`) is not accepted: give the expression an alias in the select list and order by the alias.

## Examples {#examples}

```sql
CREATE DATABASE docs_order_by;
USE docs_order_by;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT name, segment FROM customers ORDER BY segment, name DESC;
```

```result
name  segment
----  ----------
Di    enterprise
Ada   enterprise
Ed    free
Cy    smb
Bo    smb
(5 rows)
```

Each key has its own direction:

```sql
SELECT status, qty FROM orders ORDER BY status, qty DESC, id;
```

```result
status    qty
--------  ---
open      1
paid      5
paid      2
paid      1
paid      1
refunded  3
(6 rows)
```

By select-list alias, including the alias of an aggregate:

```sql
SELECT segment, count(*) AS n FROM customers GROUP BY segment ORDER BY n DESC, segment;
```

```result
segment     n
----------  -
enterprise  2
smb         2
free        1
(3 rows)
```

By position:

```sql
SELECT status, count(*) FROM orders GROUP BY status ORDER BY 2 DESC, 1;
```

```result
status    count(*)
--------  --------
paid      4
open      1
refunded  1
(3 rows)
```

By a column that is not in the select list:

```sql
SELECT name FROM customers ORDER BY segment, id;
```

```result
name
----
Ada
Di
Ed
Bo
Cy
(5 rows)
```

By a qualified name when the select list gives the column an alias:

```sql
SELECT c.segment AS seg, count(*) AS n FROM customers c JOIN orders o ON c.id = o.customer_id GROUP BY c.segment ORDER BY c.segment DESC;
```

```result
seg         n
----------  -
smb         3
enterprise  2
(2 rows)
```

## Behaviour {#behaviour}

### NULL ordering {#nulls}

`NULL` sorts as the smallest value: first with `ASC`, last with `DESC`. There is no `NULLS FIRST` or `NULLS LAST`.

```sql
SELECT c.name, o.id AS order_id FROM customers c LEFT JOIN orders o ON c.id = o.customer_id ORDER BY order_id DESC, c.name;
```

```result
name  order_id
----  --------
Cy    5
Cy    4
Bo    3
Ada   2
Ada   1
Di    NULL
Ed    NULL
(7 rows)
```

### How strings sort {#strings}

Strings compare byte by byte, with no collation: `'10'` before `'9'`, and every upper-case letter before every
lower-case one.

```sql
CREATE TABLE words (w String);
INSERT INTO words VALUES ('b'), ('B'), ('a'), ('10'), ('9'), ('Z');
SELECT w FROM words ORDER BY w;
```

```result
w
--
10
9
B
Z
a
b
(6 rows)
```

### Where a key is looked up {#qualified}

A key is looked up in this order:

1. A position, when the key is an integer.
2. The columns of the result: the output names and aliases. A qualified name `t.col` is looked up by its table
   alias, and then by the bare name `col`.
3. The columns of the `FROM` source, when the query has no `GROUP BY` or aggregate and no `DISTINCT`. This is how
   `ORDER BY segment` works when the select list does not hold `segment`.
4. A select-list item that is an aliased column reference of that name. This is why `ORDER BY c.segment` works when
   the select list says `c.segment AS seg`.

:::warning[A qualified name can resolve to a different table]
Step 2 can match the bare name of another table. In a join where both tables have an `id`, selecting `o.id` and
ordering by `c.id` sorts by `o.id`, because the result holds a column named `id`:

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

```sql
SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON c.id = o.customer_id ORDER BY c.id, o.id;
```

```result
name  id
----  ----
Di    NULL
Ed    NULL
Ada   1
Ada   2
Bo    3
Cy    4
Cy    5
(7 rows)
```

The first query sorts by customer, as written. The second returns `Di` and `Ed` first: their `o.id` is `NULL`, and
the `c.id` key was matched to the selected column `id`, which is `o.id`. Give the selected column an alias, or select
`c.id` as well, when two joined tables share a column name.
:::

### Other rules {#other-rules}

- **Stable.** Rows that are equal on every key keep their relative order.
- **Aggregates and `DISTINCT`.** The keys must be in the output (a select alias, a grouped column, a position).
  `SELECT DISTINCT segment ... ORDER BY id` fails.
- **Set operations.** `ORDER BY` after the last `SELECT` of a `UNION`, `INTERSECT` or `EXCEPT` sorts the combined
  result by the column names of the first `SELECT`. An `ORDER BY` written before `UNION` is ignored.
  See [Set operations](/docs/sql-reference/statements/select/set-operations).
- **Windows.** The `ORDER BY` inside `OVER (...)` is a different clause with fewer options; see
  [Window functions](/docs/sql-reference/statements/select/window-clause).
- **With `LIMIT`.** The sort runs before `LIMIT` and `OFFSET`.

## Errors {#errors}

```sql error="Unknown column in ORDER BY: nope"
SELECT name FROM customers ORDER BY nope;
```

```sql error="ORDER BY position 9 is not in the select list"
SELECT name FROM customers ORDER BY 9;
```

A grouped query cannot order by a column that is not in its output:

```sql error="Unknown column in ORDER BY: country"
SELECT segment, count(*) FROM customers GROUP BY segment ORDER BY country;
```

An expression as a key:

```sql error="unexpected token '('"
SELECT name FROM customers ORDER BY length(name);
```

```sql error="unexpected token 'NULLS'"
SELECT name FROM customers ORDER BY id NULLS FIRST;
```

## See also {#see-also}

- [LIMIT and OFFSET](/docs/sql-reference/statements/select/limit-offset)
- [Result order without ORDER BY](/docs/reference/limits#limits)
