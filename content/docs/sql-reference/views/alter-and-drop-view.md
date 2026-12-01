---
title: "ALTER VIEW and DROP VIEW"
sidebar_label: "ALTER VIEW, DROP VIEW"
sidebar_position: 2
description: "Change the query behind a view, or remove a view."
doc_type: reference
---

`ALTER VIEW` replaces the query of an existing view and refuses a change that would break the views built on it.
`DROP VIEW` removes a view. Neither statement touches the base tables, because a view stores no data.

For materialized views see [`ALTER MATERIALIZED VIEW`](/docs/sql-reference/views/materialized-views#alter) and
[`DROP MATERIALIZED VIEW`](/docs/sql-reference/views/materialized-views#drop).

## Syntax {#syntax}

```syntax
ALTER VIEW <view_name> AS <select_statement>

DROP VIEW [IF EXISTS] <view_name>
```

| Part | Required | Meaning |
|---|---|---|
| `<view_name>` | required | An existing view in the current database. |
| `AS <select_statement>` | required for `ALTER` | The new query. It replaces the old one as a whole; there is no way to edit part of it. |
| `IF EXISTS` | optional, `DROP` only | Do nothing, without an error, when the view does not exist. `ALTER VIEW` has no `IF EXISTS`. |

## Examples {#examples}

Set up a table and two views, one reading the other:

```sql
CREATE DATABASE docs_alter_view;
USE docs_alter_view;
CREATE TABLE orders (id Int64, customer String, amount Float64, status String);
INSERT INTO orders VALUES (1, 'ann', 10.5, 'paid'), (2, 'bob', 20.0, 'paid'), (3, 'ann', 5.0, 'open');
CREATE VIEW paid_orders AS SELECT id, customer, amount FROM orders WHERE status = 'paid';
CREATE VIEW big_paid AS SELECT id, amount FROM paid_orders WHERE amount > 8;
```

Replace the definition of `paid_orders` with a stricter filter. The columns stay the same, so `big_paid` keeps working:

```sql
ALTER VIEW paid_orders AS SELECT id, customer, amount FROM orders WHERE status = 'paid' AND amount > 15;
SELECT * FROM big_paid ORDER BY id;
```

```result
id  amount
--  ------
2   20
(1 row)
```

The new definition may have different columns, as long as every view that reads this one still runs. Adding a column
is safe:

```sql
ALTER VIEW paid_orders AS SELECT id, customer, amount, status FROM orders WHERE status = 'paid';
SELECT * FROM paid_orders ORDER BY id;
```

```result
id  customer  amount  status
--  --------  ------  ------
1   ann       10.5    paid
2   bob       20      paid
(2 rows)
```

Drop a view. `IF EXISTS` makes a second drop a no-op:

```sql
DROP VIEW big_paid;
DROP VIEW IF EXISTS big_paid;
SHOW VIEWS;
```

```result
name
-----------
paid_orders
(1 row)
```

## Behaviour {#behaviour}

### What ALTER VIEW checks {#alter-checks}

`ALTER VIEW` applies these checks in order and changes nothing if one fails:

1. The view exists. If the name belongs to a table or a materialized view the message says so.
2. Every table and view the new query names exists.
3. The new query does not read the view itself, directly or through other views. A view that reads itself could never
   be evaluated.
4. The new query analyzes cleanly against the current catalog.
5. The new query runs. The server executes it once.
6. Every view that reads this one, directly or through a chain of other views, still runs against the new definition.
   The server executes each of them once.

If step 5 or 6 fails, the server puts the old definition back and reports the error. The cost of an `ALTER VIEW` is
therefore about the cost of reading the view, and each view above it, once.

Views that read this view but not its changed columns are unaffected. Views that select a column the new definition no
longer outputs block the change, and the error names them.

### DROP VIEW and dependents {#drop-dependents}

`DROP VIEW` does not look at other views. Dropping a view that another view reads is allowed, and the dependent view
then fails whenever it is read, with an `Unknown table` error naming the dropped view. Use
[`SHOW VIEW LINEAGE`](/docs/sql-reference/views/view-lineage) before dropping to see which views read it.

`DROP VIEW` only drops views. Pointing it at a table or a materialized view reports `Unknown view`; use `DROP TABLE`
or `DROP MATERIALIZED VIEW` for those.

### Durability {#durability}

Both statements are appended to the DDL journal and replayed at startup, so a restarted server has the altered
definition, or no view at all after a drop. A view whose source tables are missing at startup is not restored (see
[`CREATE VIEW`](/docs/sql-reference/views/create-view#durability)).

## Errors {#errors}

The view does not exist:

```sql error="Unknown view: no_such_view"
ALTER VIEW no_such_view AS SELECT id FROM orders;
```

The name is a table:

```sql error="ALTER VIEW applies to views, but orders is a table"
ALTER VIEW orders AS SELECT id FROM orders;
```

The new query names a table that does not exist:

```sql error="Unknown table or view in view definition: ghost"
ALTER VIEW paid_orders AS SELECT id FROM ghost;
```

The new query reads the view itself:

```sql error="would depend on itself"
ALTER VIEW paid_orders AS SELECT id FROM paid_orders;
```

The new query selects a column that does not exist:

```sql error="Invalid view definition"
ALTER VIEW paid_orders AS SELECT nope FROM orders;
```

A view above this one needs a column the new definition drops. Here `big_paid` selects `amount`:

```sql error="it would break dependent views: big_paid"
CREATE VIEW big_paid AS SELECT id, amount FROM paid_orders WHERE amount > 8;
ALTER VIEW paid_orders AS SELECT id, customer FROM orders WHERE status = 'paid';
```

The full message names the cause: `Cannot alter view paid_orders: it would break dependent views: big_paid (Unknown
column: amount)`. The old definition is still in place afterwards.

Dropping a view that does not exist:

```sql error="Unknown view: big_paid_2"
DROP VIEW big_paid_2;
```

## See also {#see-also}

- [`CREATE VIEW`](/docs/sql-reference/views/create-view)
- [View lineage](/docs/sql-reference/views/view-lineage)
- [`SHOW VIEWS` and `DESCRIBE`](/docs/sql-reference/views/show-views)
