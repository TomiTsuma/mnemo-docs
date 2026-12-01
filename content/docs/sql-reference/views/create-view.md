---
title: "CREATE VIEW"
sidebar_label: "CREATE VIEW"
sidebar_position: 1
description: "Define a named query that runs each time it is read."
doc_type: reference
---

`CREATE VIEW` stores a `SELECT` statement under a name. The view holds no rows: every time a query reads the view,
the stored `SELECT` runs against the current contents of the tables it names.

## Syntax {#syntax}

```syntax
CREATE VIEW [IF NOT EXISTS] <view_name> AS <select_statement>
```

| Part | Required | Meaning |
|---|---|---|
| `IF NOT EXISTS` | optional | Do nothing, without an error, when a view, table or materialized view of that name exists. |
| `<view_name>` | required | An unqualified name. It shares one namespace with tables and materialized views in the current database. |
| `AS <select_statement>` | required | Any `SELECT`, including joins, aggregation, `ORDER BY`, `LIMIT`, `UNION` and subqueries. Anything other than `SELECT` after `AS` is a syntax error. |

The parser also accepts `CREATE OR REPLACE VIEW`, but the server does not replace anything: see
[CREATE OR REPLACE is ignored](#or-replace). To change a view, use [`ALTER VIEW`](/docs/sql-reference/views/alter-and-drop-view).

## Examples {#examples}

Create a database and a table, then a view over it. Reading the view runs its query:

```sql
CREATE DATABASE docs_views;
USE docs_views;
CREATE TABLE orders (id Int64, customer String, amount Float64, status String);
INSERT INTO orders VALUES (1, 'ann', 10.5, 'paid'), (2, 'bob', 20.0, 'paid'), (3, 'ann', 5.0, 'open');
CREATE VIEW paid_orders AS SELECT id, customer, amount FROM orders WHERE status = 'paid';
SELECT * FROM paid_orders ORDER BY id;
```

```result
id  customer  amount
--  --------  ------
1   ann       10.5
2   bob       20
(2 rows)
```

A view stores a definition, not data. A row inserted into the base table after the view was created shows up in the
next read:

```sql
INSERT INTO orders VALUES (4, 'cy', 7.0, 'paid');
SELECT * FROM paid_orders ORDER BY id;
```

```result
id  customer  amount
--  --------  ------
1   ann       10.5
2   bob       20
4   cy        7
(3 rows)
```

A view can read another view. The view `big_paid` reads `paid_orders`, which reads `orders`:

```sql
CREATE VIEW big_paid AS SELECT id, amount FROM paid_orders WHERE amount > 8;
SELECT * FROM big_paid ORDER BY id;
```

```result
id  amount
--  ------
1   10.5
2   20
(2 rows)
```

Query a view like a table: filter it, join it, give it an alias, aggregate it.

```sql
SELECT COUNT(*) AS n FROM paid_orders WHERE amount > 8;
```

```result
n
-
2
(1 row)
```

`IF NOT EXISTS` leaves an existing view untouched, even when the new definition differs:

```sql
CREATE VIEW IF NOT EXISTS paid_orders AS SELECT id FROM orders;
SELECT * FROM paid_orders ORDER BY id;
```

```result
id  customer  amount
--  --------  ------
1   ann       10.5
2   bob       20
4   cy        7
(3 rows)
```

### Column names {#column-names}

The view's columns are the columns of its `SELECT`. An alias names a column. An expression without an alias keeps
its source text as its name, for example `SUM(amount)` or `COUNT(*)`; give such columns an alias, because a name with
parentheses is awkward to select. `DESCRIBE VIEW` lists the columns and their types.

```sql
CREATE VIEW customer_totals AS
  SELECT customer, SUM(amount) AS total, COUNT(*) FROM orders GROUP BY customer;
DESCRIBE VIEW customer_totals;
```

```result
name      type
--------  -------
customer  String
total     Float64
COUNT(*)  Int64
(3 rows)
```

`SELECT *` in a definition is expanded when the view is read, not when it is created, so a column added to the base
table later appears in the view:

```sql
CREATE VIEW all_orders AS SELECT * FROM orders;
ALTER TABLE orders ADD COLUMN note String;
DESCRIBE VIEW all_orders;
```

```result
name      type
--------  -------
id        Int64
customer  String
amount    Float64
status    String
note      String
(5 rows)
```

A definition may join tables; qualify columns with the table aliases and alias the output columns:

```sql
CREATE TABLE customers (name String, city String);
INSERT INTO customers VALUES ('ann', 'Lyon'), ('bob', 'Oslo'), ('cy', 'Kyiv');
CREATE VIEW order_cities AS
  SELECT o.id AS order_id, c.city, o.amount
  FROM orders o JOIN customers c ON o.customer = c.name;
SELECT * FROM order_cities ORDER BY order_id;
```

```result
order_id  city  amount
--------  ----  ------
1         Lyon  10.5
2         Oslo  20
3         Lyon  5
4         Kyiv  7
(4 rows)
```

## Behaviour {#behaviour}

### What is stored {#what-is-stored}

The server keeps the parsed `SELECT`, the list of tables and views it reads (its dependencies), and a status
(`ACTIVE`). Nothing is computed and no rows are stored at creation time. The cost of a view is the cost of its
query, paid on every read.

A view is read-only. It is not a table, so `INSERT INTO` a view fails with `Unknown table`.

### Namespace and databases {#namespace}

- A view name must not collide with a table, a view or a materialized view in the same database.
- Views belong to one database and `SHOW VIEWS` lists only the current database's views. Names in the definition are
  unqualified and resolve in the current database, so `FROM other_db.t` inside a definition is rejected.
- A view cannot be read with a database prefix, so `SELECT * FROM docs_views.paid_orders` fails with
  `Unknown table`; `USE` the database and use the bare name.

### What is checked at creation {#checks}

The server checks that every table, view and materialized view the definition names exists. It finds them in
`FROM`, in `JOIN` clauses and in subqueries used inside an expression such as `WHERE id IN (SELECT ...)`.

It does not check columns. A definition that selects a column that does not exist is stored, and the error appears
when the view is read.

It also does not look at a subquery in `FROM` or at the branches after the first one of a `UNION`, `INTERSECT` or
`EXCEPT`. A table named only there is neither checked nor recorded in the view's lineage (see
[view lineage](/docs/sql-reference/views/view-lineage#limitations)); the view fails when it is read if the table is
missing.

### Dependencies and dropped tables {#dependencies}

Dropping a table (or view) that a view reads is allowed: `DROP TABLE` does not look at views. The view stays in the
catalog of the running server and every read fails until a table with that name exists again. It does not survive a
restart in that state (see [Durability](#durability)). See
[View lineage](/docs/sql-reference/views/view-lineage) for finding the views that would be affected before you drop a
table.

### CREATE OR REPLACE is ignored {#or-replace}

`CREATE OR REPLACE VIEW` parses, and then behaves like `CREATE VIEW`: when the view exists the statement fails with
`View already exists`. Use `ALTER VIEW` to change a definition, or `DROP VIEW` and `CREATE VIEW`.

### Durability {#durability}

The statement is appended to the DDL journal, a file the server replays at startup, so views survive a restart.

:::warning[A view whose table is missing does not come back]
Replaying a `CREATE VIEW` runs the same checks as the original statement. If a table or view the definition names does
not exist at startup, for example because it was dropped after the view was created, the replay is refused and the
view is **not in the catalog** after the restart. The server log records it as `[DDL replay] not applied`. The journal
record is kept: if the table exists again at a later restart, the view reappears.
:::

See [Materialized views](/docs/sql-reference/views/materialized-views#durability) for what a restart does to a
materialized view.

## Errors {#errors}

A view or table of that name already exists. The message says "View" even when the existing object is a table:

```sql error="View already exists: paid_orders"
CREATE VIEW paid_orders AS SELECT id FROM orders;
```

A table or view in the definition does not exist:

```sql error="Unknown table or view in view definition: nothing"
CREATE VIEW broken AS SELECT * FROM nothing;
```

After `AS` must come a `SELECT`:

```sql error="expected SELECT after AS"
CREATE VIEW writer AS INSERT INTO orders VALUES (9, 'x', 1.0, 'open');
```

`AS` is required:

```sql error="expected AS after view name"
CREATE VIEW no_as SELECT id FROM orders;
```

A column the definition names does not exist. The view is created, and reading it fails:

```sql error="Unknown column: nope"
CREATE VIEW bad_column AS SELECT nope FROM orders;
SELECT * FROM bad_column;
```

A view cannot be written to:

```sql error="Unknown table: paid_orders"
INSERT INTO paid_orders VALUES (9, 'x', 1.0);
```

## See also {#see-also}

- [`ALTER VIEW` and `DROP VIEW`](/docs/sql-reference/views/alter-and-drop-view)
- [Materialized views](/docs/sql-reference/views/materialized-views), which store the result
- [`SHOW VIEWS` and `DESCRIBE`](/docs/sql-reference/views/show-views)
- [View lineage](/docs/sql-reference/views/view-lineage)
