---
title: "WITH (common table expressions)"
sidebar_label: "WITH"
sidebar_position: 4
description: "Name a subquery once with WITH and use it in FROM and JOIN."
doc_type: reference
---

`WITH` gives a name to a `SELECT` so that the main query can read it like a table, once or several times.

## Syntax {#syntax}

```syntax
WITH <name> AS (<select>) [, <name> AS (<select>) ...]
SELECT ...
```

| Part | Required | Meaning |
|---|---|---|
| `<name>` | yes | The table-like name. It can appear in `FROM` or `JOIN` of the main query and of the later `WITH` items. |
| `<select>` | yes | A `SELECT`, including joins, `GROUP BY` and set operations. |

## Examples {#examples}

```sql
CREATE DATABASE docs_with;
USE docs_with;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
WITH late AS (SELECT id, name FROM customers WHERE id > 2)
SELECT name FROM late ORDER BY id;
```

```result
name
----
Cy
Di
Ed
(3 rows)
```

A name can be joined, and a later item can read an earlier one:

```sql
WITH totals AS (SELECT customer_id, sum(amount) AS total FROM orders GROUP BY customer_id),
     big AS (SELECT customer_id, total FROM totals WHERE total > 100)
SELECT c.name, b.total FROM customers c JOIN big b ON c.id = b.customer_id ORDER BY c.name;
```

```result
name  total
----  -----
Ada   200.5
Cy    320
(2 rows)
```

The same name can be read twice, with two aliases:

```sql
WITH ids AS (SELECT id FROM customers WHERE id < 3)
SELECT a.id AS a_id, b.id AS b_id FROM ids a JOIN ids b ON a.id < b.id;
```

```result
a_id  b_id
----  ----
1     2
(1 row)
```

## Behaviour {#behaviour}

- The columns of a name are the columns of its `SELECT`. `SELECT *` over a name without an alias returns them as
  `name.column`; with an alias, as `alias.column`.
- A `WITH` name hides a table or view of the same name for the statement.
- `WITH` is read only at the start of a statement. A `WITH` inside a subquery or inside parentheses is not accepted.
- Each definition must be a `SELECT` in parentheses.

## Limitations {#limitations}

- `WITH RECURSIVE` is not supported.
- A column list after the name (`WITH t(a) AS ...`) is not supported.

## Errors {#errors}

```sql error="expected AS after the WITH name 'RECURSIVE'"
WITH RECURSIVE r AS (SELECT 1 AS n) SELECT * FROM r;
```

```sql error="expected AS after the WITH name 't'"
WITH t(a) AS (SELECT 1 AS x) SELECT * FROM t;
```

## See also {#see-also}

- [FROM](/docs/sql-reference/statements/select/from)
- [Subqueries](/docs/sql-reference/statements/select/subqueries)
