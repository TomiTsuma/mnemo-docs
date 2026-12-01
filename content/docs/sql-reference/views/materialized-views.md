---
title: "Materialized views"
sidebar_label: "Materialized views"
sidebar_position: 3
description: "CREATE, ALTER and DROP MATERIALIZED VIEW: a query whose result is stored and refreshed on demand or on a schedule."
doc_type: reference
---

A materialized view runs its `SELECT` once, stores the rows, and answers reads from the stored rows. Reads are as
cheap as reads of a table, and the rows are as old as the last refresh. A plain [view](/docs/sql-reference/views/create-view)
is the opposite trade: always current, and as expensive as its query on every read.

|  | View | Materialized view |
|---|---|---|
| Stores rows | no | yes, in a table of the same name |
| Reflects changes in base tables | immediately | after the next refresh |
| Cost of a read | the cost of the query | the cost of reading a table |
| Cost of a write to a base table | none | none; the view is not touched |
| Refresh | not applicable | [`REFRESH MATERIALIZED VIEW`](/docs/sql-reference/views/refresh) or a schedule |

Nothing updates a materialized view when a base table changes. Whoever needs fresher data refreshes it, or sets a
refresh interval. Mnemosyne does not rewrite queries onto a materialized view; a query uses it only when you name it.

Everywhere the documentation says `MATERIALIZED VIEW`, the one-word form `MATERIALIZED_VIEW` is accepted too.

## CREATE MATERIALIZED VIEW {#create}

### Syntax {#create-syntax}

```syntax
CREATE MATERIALIZED VIEW [IF NOT EXISTS] <view_name>
    [STORAGE_UNIT <unit>]
    [REFRESH INCREMENTAL | REFRESH FULL | REFRESH MANUAL | REFRESH EVERY <n> <unit>]
AS <select_statement>
    [STORAGE_UNIT <unit>]
    [REFRESH INCREMENTAL | REFRESH FULL | REFRESH MANUAL | REFRESH EVERY <n> <unit>]
```

The `STORAGE_UNIT` and `REFRESH` clauses may stand before `AS`, after the `SELECT`, or both, and they may appear in any
order. If a clause is repeated, the last one wins.

| Clause | Default | Effect |
|---|---|---|
| `IF NOT EXISTS` | off | Do nothing when a view, table or materialized view of that name exists. |
| `STORAGE_UNIT <unit>` | none | Recorded on the view. The name is not checked against existing storage units, and the rows are kept in a table with the `Memory` engine whatever the value. |
| `REFRESH MANUAL` | the default | The view changes only when `REFRESH MATERIALIZED VIEW` runs. |
| `REFRESH FULL` | | Accepted and recorded. Every refresh is a full recomputation, as with every other setting. |
| `REFRESH INCREMENTAL` | | Accepted and recorded. Refresh is still a full recomputation: after rows are added to the base table, `REFRESH` produces the same rows as `FULL` would. |
| `REFRESH EVERY <n> <unit>` | | Accepted, but it does **not** start a schedule at creation time. Set the schedule with [`ALTER MATERIALIZED VIEW ... SET REFRESH EVERY`](#alter). |
| `AS <select_statement>` | required | The query. |

In `REFRESH EVERY <n> <unit>`, `<n>` is a whole number of at least 1 and `<unit>` is `SECOND`, `SECONDS`, `MINUTE`,
`MINUTES`, `HOUR`, `HOURS`, `DAY` or `DAYS`. There is no `RETAIN` or `RETENTION` clause for materialized views: adding
one is a syntax error. As for views, `CREATE OR REPLACE MATERIALIZED VIEW` parses but replaces nothing, and fails
with `Materialized view already exists` when the view exists.

### Examples {#create-examples}

Create the base table and a view that totals sales per region. The query runs at once and the rows are stored:

```sql
CREATE DATABASE docs_mv;
USE docs_mv;
CREATE TABLE sales (id Int64, region String, amount Float64);
INSERT INTO sales VALUES (1, 'eu', 10.0), (2, 'eu', 5.0), (3, 'us', 7.0);
CREATE MATERIALIZED VIEW revenue_by_region AS
  SELECT region, SUM(amount) AS total FROM sales GROUP BY region;
SELECT * FROM revenue_by_region ORDER BY region;
```

```result
region  total
------  -----
eu      15
us      7
(2 rows)
```

The base table changes; the view does not:

```sql
INSERT INTO sales VALUES (4, 'us', 3.0);
SELECT * FROM revenue_by_region ORDER BY region;
```

```result
region  total
------  -----
eu      15
us      7
(2 rows)
```

A refresh brings the view up to date:

```sql
REFRESH MATERIALIZED VIEW revenue_by_region;
SELECT * FROM revenue_by_region ORDER BY region;
```

```result
region  total
------  -----
eu      15
us      10
(2 rows)
```

The clauses may come before `AS` or after the query. These two statements are equivalent:

```sql
CREATE MATERIALIZED VIEW sales_ids REFRESH MANUAL AS SELECT id, region FROM sales;
CREATE MATERIALIZED VIEW sales_ids_2 AS SELECT id, region FROM sales REFRESH MANUAL;
SELECT COUNT(*) AS n FROM sales_ids_2;
```

```result
n
-
4
(1 row)
```

`IF NOT EXISTS` is a no-op when the view is already there:

```sql
CREATE MATERIALIZED VIEW IF NOT EXISTS revenue_by_region AS SELECT region FROM sales;
DESCRIBE MATERIALIZED VIEW revenue_by_region;
```

```result
name    type
------  -------
region  String
total   Float64
(2 rows)
```

## ALTER MATERIALIZED VIEW {#alter}

### Syntax {#alter-syntax}

```syntax
ALTER MATERIALIZED VIEW <view_name> SET REFRESH EVERY <n> <unit>
ALTER MATERIALIZED VIEW <view_name> SET REFRESH MANUAL
ALTER MATERIALIZED VIEW <view_name> AS <select_statement>
```

| Form | Effect |
|---|---|
| `SET REFRESH EVERY <n> <unit>` | Refresh on a schedule: the [scheduler](/docs/sql-reference/views/refresh#scheduler) refreshes the view once `<n>` `<unit>` have passed since its last refresh attempt. Units as in `CREATE`. |
| `SET REFRESH MANUAL` | Stop the schedule. The view then changes only on `REFRESH MATERIALIZED VIEW`. |
| `AS <select_statement>` | Replace the query. The new query runs at once, the stored table is dropped and recreated with the new columns, and the rows are loaded. The refresh schedule is kept. |

`ALTER MATERIALIZED VIEW ... AS` checks that the new query's tables and views exist, that it does not read the view
itself, and that it runs. Unlike `ALTER VIEW`, it does not run the views that read this one, so a dependent view
can fail afterwards.

### Examples {#alter-examples}

Schedule a refresh every five minutes, then switch back to manual refresh:

```sql
ALTER MATERIALIZED VIEW revenue_by_region SET REFRESH EVERY 5 MINUTES;
ALTER MATERIALIZED VIEW revenue_by_region SET REFRESH MANUAL;
```

Change the query. The stored table takes the new columns:

```sql
ALTER MATERIALIZED VIEW revenue_by_region AS
  SELECT region, COUNT(*) AS orders, SUM(amount) AS total FROM sales GROUP BY region;
SELECT * FROM revenue_by_region ORDER BY region;
```

```result
region  orders  total
------  ------  -----
eu      2       15
us      2       10
(2 rows)
```

## DROP MATERIALIZED VIEW {#drop}

```syntax
DROP MATERIALIZED VIEW [IF EXISTS] <view_name>
```

Removes the catalog entry and the stored rows. Other views and materialized views that read it are not checked or
changed; they fail the next time they run.

```sql
DROP MATERIALIZED VIEW sales_ids;
DROP MATERIALIZED VIEW IF EXISTS sales_ids;
SELECT COUNT(*) AS n FROM sales;
```

```result
n
-
4
(1 row)
```

## Behaviour {#behaviour}

### What is stored {#what-is-stored}

A materialized view has two parts: a catalog entry with the definition, the names it depends on, the refresh settings
and the refresh history, and a table with the view's name that holds the rows. Because the rows live in a table of the
same name:

- you read the view with `SELECT ... FROM <view_name>`, and it also appears in `SHOW TABLES`;
- its name cannot be reused by a table, a view or another materialized view;
- `SELECT *` from it shows the columns and types of the query that produced it (`DESCRIBE MATERIALIZED VIEW`).

The table is a `Memory` table. The rows are not written to disk by the view itself, see [Durability](#durability).

:::warning[The table is writable]
Because the backing store is a table, `INSERT INTO <materialized_view>` succeeds and the row is returned by reads.
The next refresh replaces all rows, and the inserted row is gone. Do not write to a materialized view.
:::

### Staleness {#staleness}

The rows are what the query returned at the last successful refresh (or at creation, or at the last
`ALTER ... AS`). They are not updated when a base table changes. `SHOW MATERIALIZED VIEW STATUS` reports how many
seconds ago that was (see [SHOW VIEWS](/docs/sql-reference/views/show-views#status)).

Anything that reads the stored rows reads stale data. That includes a plain view or another materialized view built on
top of one, and `EXPORT TABLE <materialized_view> TO CONNECTOR ...`, which sends the stored rows and does not
recompute them. Against a mock REST endpoint, this sequence sends the old totals, and only the second export, after a
refresh, sends the new ones:

```sql no-run
INSERT INTO sales VALUES (5, 'eu', 5.0);
EXPORT TABLE revenue_by_region TO CONNECTOR sink;
REFRESH MATERIALIZED VIEW revenue_by_region;
EXPORT TABLE revenue_by_region TO CONNECTOR sink MODE OVERWRITE;
```

This is not run by the documentation check because it needs a connector (`sink`, a `REST` connector) that points
at a reachable HTTP server.

### Creation {#creation}

`CREATE MATERIALIZED VIEW` checks that every table and view in the definition exists, runs the query, and stores the
result. If the query fails, nothing is created. A query that returns no columns is refused. A view over an empty
table is valid and holds no rows; it is refreshed like any other.

### Dependencies and dropped tables {#dependencies}

The server records the tables and views the query reads. Dropping one of them is not refused, and no refresh runs
because of it. The next refresh fails, the view's status becomes `DEGRADED` with the error, and the rows from the last
good refresh stay readable. A later successful refresh, for example after the table is recreated, returns the
status to `ACTIVE`.

A materialized view that reads another materialized view reads the other view's stored rows. Refreshing one does not
refresh the other.

### Durability {#durability}

The `CREATE`, `ALTER` and `DROP` statements for views and materialized views are appended to a DDL journal, a file in
the server's catalog directory. At startup the server replays the journal after the tables are loaded. For a
materialized view this means the view is created again, so the query runs against the tables as they are at that
moment and the rows are fresh. A schedule set with `ALTER ... SET REFRESH EVERY` is replayed too. What is not kept
across a restart is the refresh history: the refresh counters in `SHOW MATERIALIZED VIEW METRICS` restart from zero,
and `last_refreshed_at` is the restart time.

:::warning[A missing base table removes the view at restart]
If a table or view the query reads does not exist when the server starts, replaying the `CREATE` fails (the log says
`[DDL replay] not applied`) and the materialized view is not in the catalog, so its last stored rows can no longer be
read as a view. The journal record is kept, and the view comes back at a later restart if the table exists then.
:::

### Dropping the backing table by hand {#drop-table}

`DROP TABLE <materialized_view>` removes the stored rows but not the catalog entry. The view stays in
`SHOW MATERIALIZED VIEWS` and reads fail with `Unknown table`. Always use `DROP MATERIALIZED VIEW`.

## Errors {#errors}

The view already exists:

```sql error="Materialized view already exists: revenue_by_region"
CREATE MATERIALIZED VIEW revenue_by_region AS SELECT region FROM sales;
```

A table or view in the definition does not exist:

```sql error="Unknown table or view in materialized view definition: nothere"
CREATE MATERIALIZED VIEW broken AS SELECT region FROM nothere;
```

A column does not exist. The query runs at creation, so nothing is created:

```sql error="Unknown column: nope"
CREATE MATERIALIZED VIEW broken AS SELECT nope FROM sales;
```

A refresh interval of zero, or a unit that does not exist:

```sql error="the refresh interval must be at least 1"
ALTER MATERIALIZED VIEW revenue_by_region SET REFRESH EVERY 0 SECONDS;
```

```sql error="expected SECONDS, MINUTES, HOURS or DAYS after the refresh interval"
ALTER MATERIALIZED VIEW revenue_by_region SET REFRESH EVERY 3 WEEKS;
```

An unknown refresh mode in `CREATE`:

```sql error="expected INCREMENTAL, FULL, MANUAL, or EVERY after REFRESH"
CREATE MATERIALIZED VIEW m2 REFRESH SOMETIMES AS SELECT region FROM sales;
```

A `RETAIN` clause, which materialized views do not have:

```sql error="expected AS after materialized view name"
CREATE MATERIALIZED VIEW m3 RETAIN 7 DAYS AS SELECT region FROM sales;
```

`ALTER MATERIALIZED VIEW` on a table, or on a name that does not exist:

```sql error="ALTER MATERIALIZED VIEW applies to materialized views, but sales is a table"
ALTER MATERIALIZED VIEW sales SET REFRESH MANUAL;
```

```sql error="Unknown materialized view: nothere"
ALTER MATERIALIZED VIEW nothere SET REFRESH MANUAL;
```

`ALTER MATERIALIZED VIEW` with a property other than `REFRESH`:

```sql error="expected REFRESH"
ALTER MATERIALIZED VIEW revenue_by_region SET RETENTION 7 DAYS;
```

Dropping a view that does not exist:

```sql error="Unknown materialized view: nothere"
DROP MATERIALIZED VIEW nothere;
```

## Limitations {#limitations}

- A materialized view whose base table is missing when the server starts is not restored, even though its rows were
  readable before the restart.

- `REFRESH INCREMENTAL` and `REFRESH FULL` are recorded but both recompute the whole view.
- `REFRESH EVERY` in `CREATE MATERIALIZED VIEW` does not schedule anything; use `ALTER`.
- `STORAGE_UNIT` is not validated and does not change where the rows live.
- There is no retention policy for materialized views.
- Nothing rewrites a query onto a materialized view, so `SHOW MATERIALIZED VIEW METRICS` does not report hit counts
  or latency savings.

## See also {#see-also}

- [`REFRESH MATERIALIZED VIEW` and the refresh scheduler](/docs/sql-reference/views/refresh)
- [`SHOW VIEWS`, `SHOW MATERIALIZED VIEWS`, status and metrics](/docs/sql-reference/views/show-views)
- [View lineage](/docs/sql-reference/views/view-lineage)
- [`CREATE VIEW`](/docs/sql-reference/views/create-view)
