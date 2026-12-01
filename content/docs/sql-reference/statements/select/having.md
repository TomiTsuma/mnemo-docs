---
title: "HAVING"
sidebar_label: "HAVING"
sidebar_position: 8
description: "Filter groups after aggregation, with conditions on aggregates and group keys."
doc_type: reference
---

`HAVING` keeps the groups for which a condition is true. `WHERE` filters rows before grouping; `HAVING` filters the
groups that `GROUP BY` produced.

## Syntax {#syntax}

```syntax
HAVING <condition>
```

| Part | Meaning |
|---|---|
| `<condition>` | A boolean expression over aggregates, `GROUP BY` expressions and select-list aliases. |

## Examples {#examples}

```sql
CREATE DATABASE docs_having;
USE docs_having;
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT customer_id, count(*) AS n FROM orders GROUP BY customer_id HAVING count(*) > 1 ORDER BY customer_id;
```

```result
customer_id  n
-----------  -
1            2
3            2
(2 rows)
```

The condition can use an aggregate that is not in the select list:

```sql
SELECT status FROM orders GROUP BY status HAVING sum(amount) > 100 ORDER BY status;
```

```result
status
------
paid
(1 row)
```

A select-list alias can name the aggregate:

```sql
SELECT status, sum(amount) AS revenue FROM orders GROUP BY status HAVING revenue > 15 AND status <> 'open' ORDER BY status;
```

```result
status    revenue
--------  -------
paid      542.5
refunded  15.25
(2 rows)
```

A condition on a group key can go in `HAVING`, but `WHERE` applies it before grouping, which is the clearer place for it:

```sql
SELECT status, count(*) AS n FROM orders GROUP BY status HAVING status = 'paid';
```

```result
status  n
------  -
paid    4
(1 row)
```

`HAVING` with an aggregate and no `GROUP BY` filters the single group:

```sql
SELECT count(*) AS n FROM orders HAVING count(*) > 100;
```

```result
n
-
(0 rows)
```

## Behaviour {#behaviour}

- The same rule as the select list applies: a column in `HAVING` must be a `GROUP BY` expression or be inside an
  aggregate function. See [GROUP BY](/docs/sql-reference/statements/select/group-by#errors).
- A `HAVING` clause makes the query an aggregate query. Without `GROUP BY` the whole input is one group.
- An aggregate is allowed in `HAVING`; it is not allowed in `WHERE`.
- `HAVING` cannot contain window functions, since a query cannot combine grouping and window functions.

## Errors {#errors}

```sql error="Column 'customer_id' must appear in GROUP BY or inside an aggregate function"
SELECT status FROM orders GROUP BY status HAVING customer_id = 1;
```

A `HAVING` on a plain column, with no `GROUP BY` and no aggregate:

```sql error="Column 'status' must appear in GROUP BY or inside an aggregate function"
SELECT status FROM orders HAVING status = 'paid';
```

## See also {#see-also}

- [GROUP BY](/docs/sql-reference/statements/select/group-by)
- [WHERE](/docs/sql-reference/statements/select/where)
