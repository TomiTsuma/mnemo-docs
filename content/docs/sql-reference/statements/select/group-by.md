---
title: "GROUP BY"
sidebar_label: "GROUP BY"
sidebar_position: 7
description: "Group rows by one or more expressions and compute aggregates per group."
doc_type: reference
---

`GROUP BY` splits the rows into groups of equal values and returns one row per group. Aggregate functions in the
select list are computed per group.

## Syntax {#syntax}

```syntax
SELECT <group_expr | aggregate> [, ...]
FROM ...
[WHERE <condition>]
GROUP BY <expression> [, <expression> ...]
```

| Part | Meaning |
|---|---|
| `<expression>` | A column, a select-list alias, or any expression over columns: `id % 2`, `year(ordered_on)`, `upper(segment)`. |

The aggregate functions (`count`, `sum`, `avg`, `min`, `max` and others) are listed in
[Functions](/docs/sql-reference/functions).

## Examples {#examples}

```sql
CREATE DATABASE docs_group_by;
USE docs_group_by;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT status, count(*) AS n, sum(amount) AS revenue FROM orders GROUP BY status ORDER BY status;
```

```result
status    n  revenue
--------  -  -------
open      1  20
paid      4  542.5
refunded  1  15.25
(3 rows)
```

Several keys:

```sql
SELECT segment, country, count(*) AS n FROM customers GROUP BY segment, country ORDER BY segment, country;
```

```result
segment     country  n
----------  -------  -
enterprise  DE       1
enterprise  UK       1
free        FR       1
smb         UK       1
smb         US       1
(5 rows)
```

A group by an expression. The select list can repeat the expression:

```sql
SELECT year(ordered_on) AS y, month(ordered_on) AS m, sum(amount) AS revenue FROM orders GROUP BY year(ordered_on), month(ordered_on) ORDER BY y, m;
```

```result
y     m  revenue
----  -  -------
2026  1  200.5
2026  2  315.25
2026  3  62
(3 rows)
```

A select-list alias can be used as the key:

```sql
SELECT upper(segment) AS seg, count(*) AS n FROM customers GROUP BY seg ORDER BY seg;
```

```result
seg         n
----------  -
ENTERPRISE  2
FREE        1
SMB         2
(3 rows)
```

Grouping a join. A group of `NULL` keys is a group of its own:

```sql
SELECT o.id AS order_id, count(*) AS rows_in_group FROM customers c LEFT JOIN orders o ON c.id = o.customer_id GROUP BY o.id ORDER BY order_id;
```

```result
order_id  rows_in_group
--------  -------------
NULL      2
1         1
2         1
3         1
4         1
5         1
(6 rows)
```

An aggregate without `GROUP BY` treats the whole input as one group, even when it is empty:

```sql
SELECT count(*) AS n, sum(amount) AS total, max(amount) AS biggest FROM orders WHERE status = 'none';
```

```result
n  total  biggest
-  -----  -------
0  NULL   NULL
(1 row)
```

## Behaviour {#behaviour}

- **The rule.** Every non-aggregate item of the select list, and of `HAVING`, must be a `GROUP BY` expression or be
  built only from `GROUP BY` expressions. Any other column is rejected. See [Errors](#errors).
- **Aliases.** A select-list alias can be named in `GROUP BY`, as in `GROUP BY seg`.
- **No positions.** `GROUP BY 1` does not mean the first select item. The `1` is a constant, so the query fails
  with the error above for any selected column. Name the expression. (`ORDER BY 1` does accept positions.)
- **Order of the output.** Without `ORDER BY` the groups come back in the order in which each key first appears in
  the input. This is how the server works today, not a guarantee. Add `ORDER BY` whenever the order matters.
- **`NULL` keys** form one group. `count(<column>)` does not count `NULL` values, and a `sum`, `avg`, `min` or `max`
  over a group that holds only `NULL` is `NULL`.
- **Empty input.** With `GROUP BY` and no rows, the result has no rows. Without `GROUP BY`, one row is returned:
  `count` is 0 and `sum`, `avg`, `min` and `max` are `NULL`.
- **Aggregates cannot be nested** (`sum(sum(x))`) and are not allowed in `WHERE`.
- **Windows.** A query cannot have both `GROUP BY` (or an aggregate) and a window function. See
  [Window functions](/docs/sql-reference/statements/select/window-clause#limitations).
- **Duplicates and constants** in the `GROUP BY` list (`GROUP BY status, status`, `GROUP BY segment, 'x'`) are
  accepted and change nothing.
- **Integer `sum`.** Totals above the `Int64` range do not wrap; see
  [Integer sums](/docs/reference/limits#limits).

## Errors {#errors}

A selected column that is neither grouped nor aggregated:

```sql error="Column 'name' must appear in GROUP BY or inside an aggregate function"
SELECT segment, name, count(*) FROM customers GROUP BY segment;
```

The same rule applies with no `GROUP BY` at all, when an aggregate is present:

```sql error="Column 'id' must appear in GROUP BY or inside an aggregate function"
SELECT id, count(*) FROM customers;
```

A positional key is a constant, so the grouped column is still not covered:

```sql error="Column 'segment' must appear in GROUP BY or inside an aggregate function"
SELECT segment, count(*) FROM customers GROUP BY 1;
```

An expression key does not cover the column inside it:

```sql error="Column 'segment' must appear in GROUP BY or inside an aggregate function"
SELECT segment, count(*) FROM customers GROUP BY upper(segment);
```

A nested aggregate:

```sql error="Aggregate function sum is not allowed here"
SELECT sum(sum(amount)) FROM orders;
```

## See also {#see-also}

- [HAVING](/docs/sql-reference/statements/select/having)
- [ORDER BY](/docs/sql-reference/statements/select/order-by)
- [DISTINCT](/docs/sql-reference/statements/select/distinct), which is a `GROUP BY` over the whole select list
- [Functions](/docs/sql-reference/functions)
