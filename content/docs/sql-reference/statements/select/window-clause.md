---
title: "Window functions: the OVER clause"
sidebar_label: "Window functions (OVER)"
sidebar_position: 15
description: "The OVER clause: PARTITION BY, ORDER BY, the fixed frame, the supported window functions and their limits."
doc_type: reference
---

A window function computes a value for each row from a set of related rows (its partition) without collapsing the
rows, as `GROUP BY` does. The `OVER` clause says which rows belong to the partition and in what order they are read.

This page documents the `OVER` clause. Each window function (`row_number`, `rank`, `lag`, `sum`, ...) is documented
with the [functions](/docs/sql-reference/functions).

## Syntax {#syntax}

```syntax
<function>(<args>) OVER ( [PARTITION BY <expr> [, <expr> ...]] [ORDER BY <column> [ASC | DESC] [, ...]] )
```

| Part | Required | Meaning |
|---|---|---|
| `PARTITION BY <expr>, ...` | no | Rows with equal values form one partition. Any expression is allowed. Without it, the whole result is one partition. |
| `ORDER BY <column> [ASC \| DESC], ...` | no | The order of rows inside a partition. Plain column names only (see below). Rows equal on all keys are **peers**. |
| `OVER ()` | | One partition, no order. |

There is **no frame clause**. `ROWS BETWEEN ...`, `RANGE BETWEEN ...` and named windows (`OVER w`,
`WINDOW w AS (...)`) are syntax errors. The frame is fixed; see [The frame](#frame).

## Window functions {#functions}

| Function | Result |
|---|---|
| `row_number()` | 1, 2, 3, ... in partition order. |
| `rank()` | The row number of the first peer. Ties share a rank and leave a gap. |
| `dense_rank()` | Like `rank`, with no gaps. |
| `ntile(n)` | The bucket number 1 to `n`. `n` must be a positive integer literal. |
| `lag(expr [, offset [, default]])` | The value `offset` rows before (default 1). `NULL`, or `default`, outside the partition. `offset` must be a constant. |
| `lead(expr [, offset [, default]])` | The value `offset` rows after. |
| `first_value(expr)` | The value of the first row of the partition. |
| `count`, `sum`, `avg`, `min`, `max` | The aggregate over the frame. `count(*)` and `count(DISTINCT x)` are accepted. |
| `quantile`, `percentile`, `median` | The aggregate over the frame. |

`last_value`, `nth_value`, `percent_rank` and `cume_dist` are not available. Any other function name after
`OVER` fails with `Unknown window function: <name>`.

## Examples {#examples}

```sql
CREATE DATABASE docs_window;
USE docs_window;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT id, customer_id, amount, row_number() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rank_in_customer FROM orders ORDER BY id;
```

```result
id  customer_id  amount  rank_in_customer
--  -----------  ------  ----------------
1   1            120.5   1
2   1            80      2
3   2            15.25   1
4   3            300     1
5   3            20      2
6   9            42      1
(6 rows)
```

A running total. With `ORDER BY` the aggregate covers the rows from the start of the partition to the current row:

```sql
SELECT id, qty, sum(qty) OVER (ORDER BY id) AS running_qty FROM orders ORDER BY id;
```

```result
id  qty  running_qty
--  ---  -----------
1   2    2
2   1    3
3   3    6
4   5    11
5   1    12
6   1    13
(6 rows)
```

Without `ORDER BY`, the aggregate covers the whole partition:

```sql
SELECT id, customer_id, sum(qty) OVER (PARTITION BY customer_id) AS qty_of_customer, sum(qty) OVER () AS qty_total FROM orders ORDER BY id;
```

```result
id  customer_id  qty_of_customer  qty_total
--  -----------  ---------------  ---------
1   1            3                13
2   1            3                13
3   2            3                13
4   3            6                13
5   3            6                13
6   9            1                13
(6 rows)
```

Ties. `rank` leaves gaps, `dense_rank` does not, and peers share a running sum:

```sql
SELECT id, qty, rank() OVER (ORDER BY qty) AS r, dense_rank() OVER (ORDER BY qty) AS d, sum(qty) OVER (ORDER BY qty) AS running_by_qty FROM orders ORDER BY id;
```

```result
id  qty  r  d  running_by_qty
--  ---  -  -  --------------
1   2    4  2  5
2   1    1  1  3
3   3    5  3  8
4   5    6  4  13
5   1    1  1  3
6   1    1  1  3
(6 rows)
```

`lag` and `lead`, with a default for the edge rows:

```sql
SELECT id, qty, lag(qty) OVER (ORDER BY id) AS prev_qty, lead(qty, 1, 0) OVER (ORDER BY id) AS next_qty FROM orders ORDER BY id;
```

```result
id  qty  prev_qty  next_qty
--  ---  --------  --------
1   2    NULL      1
2   1    2         3
3   3    1         5
4   5    3         1
5   1    5         1
6   1    1         0
(6 rows)
```

A window over joined rows, partitioned by an expression of a joined table:

```sql
SELECT c.name, o.amount, rank() OVER (PARTITION BY c.segment ORDER BY o.amount DESC) AS rank_in_segment
FROM customers c JOIN orders o ON c.id = o.customer_id ORDER BY rank_in_segment, c.name;
```

```result
name  amount  rank_in_segment
----  ------  ---------------
Ada   120.5   1
Cy    300     1
Ada   80      2
Cy    20      2
Bo    15.25   3
(5 rows)
```

To rank grouped results, group in a derived table and put the window outside it:

```sql
SELECT t.customer_id, t.spent, rank() OVER (ORDER BY t.spent DESC) AS spend_rank
FROM (SELECT customer_id, sum(amount) AS spent FROM orders GROUP BY customer_id) t ORDER BY spend_rank;
```

```result
customer_id  spent  spend_rank
-----------  -----  ----------
3            320    1
1            200.5  2
9            42     3
2            15.25  4
(4 rows)
```

## Behaviour {#behaviour}

### The frame {#frame}

The frame is not configurable:

- **With `ORDER BY`**: from the first row of the partition through the **last peer** of the current row. This is
  `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. Rows that tie on the `ORDER BY` columns get the same value.
- **Without `ORDER BY`**: the whole partition.
- `row_number`, `rank`, `dense_rank`, `ntile`, `lag`, `lead` and `first_value` do not use a frame; they use the
  position in the sorted partition. `first_value` returns the first row of the partition in `ORDER BY` order.

For a moving window (the last three rows) or a window that looks forward, there is no frame syntax.

### Order and names {#order-and-names}

- **`ORDER BY` inside `OVER`** takes column names only, optionally qualified (`o.id`), and `ASC` or `DESC`. It does not
  take an expression, a position, or a select-list alias. `OVER (ORDER BY amount * 2)`, `OVER (ORDER BY 1)` and
  `OVER (ORDER BY alias)` fail. The name must be a column of the `FROM` source.
- **`PARTITION BY`** takes any expression: `PARTITION BY upper(status)`.
- **Order of the result.** A window does not sort the result. Add `ORDER BY` to the query for a stable order.
- **Evaluation order.** Windows run after `FROM`, `JOIN` and `WHERE`, and before `DISTINCT`, `ORDER BY` and `LIMIT`.
  A `LIMIT` therefore cuts rows after `row_number` was assigned.
- **Column names.** An unaliased window function is named `<function text>_over`, for example `sum(qty)_over` or
  `row_number()_over`. Alias it.
- **`DISTINCT`** applies to the finished rows, including the window values.

### Integer sums {#sums}

A running or partition `sum` of integers does not wrap when it passes the `Int64` limit. See
[Integer sums](/docs/reference/limits#limits) for the exact results, including
the difference between a `sum` with and without `ORDER BY` in `OVER`.

## Limitations {#limitations}

- **No `GROUP BY` or aggregate in the same query block.** A query with a window function cannot also have `GROUP BY`,
  `HAVING` or a plain aggregate in its select list. Put the grouping in a derived table (as in the last example) and
  the window in the outer query.
- **Windows only in the select list.** A window function in `WHERE` or `HAVING` is rejected. Wrap the query and
  filter outside.
- **No frame clause and no named windows.**

## Errors {#errors}

```sql error="Window functions cannot be combined with GROUP BY or aggregate functions yet"
SELECT customer_id, sum(amount) AS s, rank() OVER (ORDER BY customer_id) AS r FROM orders GROUP BY customer_id;
```

```sql error="Window function row_number is not allowed in this expression"
SELECT id FROM orders WHERE row_number() OVER (ORDER BY id) = 1;
```

```sql error="Unknown window function: last_value"
SELECT id, last_value(amount) OVER (ORDER BY id) FROM orders;
```

```sql error="expected ) after OVER clause"
SELECT id, sum(qty) OVER (ORDER BY id ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) FROM orders;
```

```sql error="expected ( after OVER"
SELECT id, sum(qty) OVER w FROM orders;
```

```sql error="Unknown column in window ORDER BY: nope"
SELECT id, row_number() OVER (ORDER BY nope) FROM orders;
```

```sql error="NTILE needs a positive integer number of buckets"
SELECT id, ntile(0) OVER (ORDER BY id) FROM orders;
```

## See also {#see-also}

- [Functions](/docs/sql-reference/functions), where each window function is described
- [GROUP BY](/docs/sql-reference/statements/select/group-by)
- [ORDER BY](/docs/sql-reference/statements/select/order-by)
