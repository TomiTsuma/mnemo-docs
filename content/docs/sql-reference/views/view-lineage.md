---
title: "SHOW VIEW LINEAGE"
sidebar_label: "View lineage"
sidebar_position: 5
description: "List the tables and views each view reads, directly and through other views."
doc_type: reference
---

`SHOW VIEW LINEAGE` answers "what does this view read?" and, by scanning the result for a name, "which views would a
change to this table affect?". It covers views and materialized views, and follows chains of views down to the
tables.

## Syntax {#syntax}

```syntax
SHOW VIEW LINEAGE [<view_name>]
```

| Part | Required | Meaning |
|---|---|---|
| `<view_name>` | optional | A view or materialized view in the current database. Without it, the statement lists every view and materialized view of the current database, in name order. |

The word `VIEW` must be singular: `SHOW VIEWS LINEAGE` and `SHOW VIEW_LINEAGE` are syntax errors. The keywords are
case-insensitive.

### Result columns {#columns}

Every row is one edge: a view reads a source. All columns are strings.

| Column | Meaning |
|---|---|
| `view` | The view the row is about (the one named in the statement, or one of all views). |
| `view_type` | `VIEW` or `MATERIALIZED_VIEW`. |
| `depth` | `1` if `view` reads `source` itself; `2` if a view that `view` reads reads `source`; and so on. |
| `via` | The view that reads `source`. It is `view` itself when `depth` is `1`. |
| `source` | A table or view that `via` reads. |
| `source_type` | `TABLE`, `VIEW`, `MATERIALIZED_VIEW`, or `MISSING` when `source` no longer exists. |

## How it is computed {#how}

When a view is created or altered, the server records the names of the tables and views its query reads. That list
is stored with the view. `SHOW VIEW LINEAGE` does not parse the query again: it reads the stored lists and walks them.

For one view the walk lists its direct sources in name order, and after each source that is itself a view it lists
what that view reads, one level deeper. The rows therefore read as a tree, top to bottom. The type of each source
is looked up at the time of the statement, so the `source_type` shows what exists now. A materialized view is
recognised before a table of the same name, because its rows live in a table with the view's name.

Without a view name, the statement does this for every view and materialized view of the current database and
concatenates the results in name order.

## Examples {#examples}

Two tables, a view over a join, a materialized view over a table, and a view over each:

```sql
CREATE DATABASE docs_lineage;
USE docs_lineage;
CREATE TABLE customers (id Int64, name String);
CREATE TABLE orders (id Int64, customer_id Int64, total Float64);
INSERT INTO customers VALUES (1, 'ann'), (2, 'bob');
INSERT INTO orders VALUES (1, 1, 10.0), (2, 2, 20.0), (3, 1, 5.0);
CREATE VIEW customer_base AS SELECT id, name FROM customers;
CREATE VIEW customer_orders AS
  SELECT c.name, o.total FROM customer_base c JOIN orders o ON o.customer_id = c.id;
CREATE MATERIALIZED VIEW order_totals AS
  SELECT customer_id, SUM(total) AS spend FROM orders GROUP BY customer_id;
CREATE VIEW spend_report AS SELECT customer_id, spend FROM order_totals;
SHOW VIEW LINEAGE customer_orders;
```

```result
view             view_type  depth  via              source         source_type
---------------  ---------  -----  ---------------  -------------  -----------
customer_orders  VIEW       1      customer_orders  customer_base  VIEW
customer_orders  VIEW       2      customer_base    customers      TABLE
customer_orders  VIEW       1      customer_orders  orders         TABLE
(3 rows)
```

`customer_orders` reads `customer_base` and `orders` directly (depth 1). `customer_base` reads `customers`, which
shows as depth 2 with `via` `customer_base`.

A view can sit on a materialized view, and a materialized view can be the root:

```sql
SHOW VIEW LINEAGE spend_report;
```

```result
view          view_type  depth  via           source        source_type
------------  ---------  -----  ------------  ------------  -----------------
spend_report  VIEW       1      spend_report  order_totals  MATERIALIZED_VIEW
spend_report  VIEW       2      order_totals  orders        TABLE
(2 rows)
```

```sql
SHOW VIEW LINEAGE order_totals;
```

```result
view          view_type          depth  via           source  source_type
------------  -----------------  -----  ------------  ------  -----------
order_totals  MATERIALIZED_VIEW  1      order_totals  orders  TABLE
(1 row)
```

Without a name, every view in the database is listed. The root of each row is in `view`:

```sql
SHOW VIEW LINEAGE;
```

```result
view             view_type          depth  via              source         source_type
---------------  -----------------  -----  ---------------  -------------  -----------------
customer_base    VIEW               1      customer_base    customers      TABLE
customer_orders  VIEW               1      customer_orders  customer_base  VIEW
customer_orders  VIEW               2      customer_base    customers      TABLE
customer_orders  VIEW               1      customer_orders  orders         TABLE
order_totals     MATERIALIZED_VIEW  1      order_totals     orders         TABLE
spend_report     VIEW               1      spend_report     order_totals   MATERIALIZED_VIEW
spend_report     VIEW               2      order_totals     orders         TABLE
(7 rows)
```

### A dropped source {#missing}

Dropping a table a view reads is allowed. The lineage still lists it, marked `MISSING`, which is how you find the
views that are now broken:

```sql
DROP TABLE customers;
SHOW VIEW LINEAGE customer_base;
```

```result
view           view_type  depth  via            source     source_type
-------------  ---------  -----  -------------  ---------  -----------
customer_base  VIEW       1      customer_base  customers  MISSING
(1 row)
```

## Behaviour {#behaviour}

- Only views of the current database appear. Switch with `USE` to list another database.
- A source that no longer exists is listed as `MISSING`, with nothing below it.
- The order is stable: views by name, and sources by name within a view.
- Lineage is read from the catalog and costs nothing proportional to the data.
- The statement returns no rows for a database with no views, and for a view whose definition names no tables the
  server tracked.

## Limitations {#limitations}

- Columns are not tracked. The catalog records which tables and views a definition names, not which of their columns
  it uses, and not how a column was computed.
- The recorded sources are those in `FROM`, in `JOIN` clauses and in subqueries inside expressions (for example
  `WHERE id IN (SELECT ...)`). A table that appears only in a subquery in `FROM`, or only in the second or later branch
  of a `UNION`, `INTERSECT` or `EXCEPT`, is missing from the lineage. A view such as
  `SELECT id FROM (SELECT id FROM orders) AS t` has no lineage rows at all.
- `DROP TABLE` does not use the lineage to refuse the drop.

## Errors {#errors}

The name is not a view or a materialized view (a table gives the same error):

```sql error="Unknown view: no_such_view"
SHOW VIEW LINEAGE no_such_view;
```

```sql error="Unknown view: orders"
SHOW VIEW LINEAGE orders;
```

The underscore spelling is not a statement:

```sql error="unknown SHOW subject 'VIEW_LINEAGE'"
SHOW VIEW_LINEAGE;
```

## See also {#see-also}

- [`CREATE VIEW`](/docs/sql-reference/views/create-view)
- [Materialized views](/docs/sql-reference/views/materialized-views)
- [`SHOW VIEWS` and `DESCRIBE`](/docs/sql-reference/views/show-views)
