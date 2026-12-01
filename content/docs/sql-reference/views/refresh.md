---
title: "REFRESH MATERIALIZED VIEW"
sidebar_label: "REFRESH"
sidebar_position: 4
description: "Recompute a materialized view now, or let the scheduler refresh it on an interval."
doc_type: reference
---

`REFRESH MATERIALIZED VIEW` runs the view's query again and replaces the stored rows with the result. A view with a
refresh interval is refreshed by a background scheduler with the same effect.

## Syntax {#syntax}

```syntax
REFRESH MATERIALIZED VIEW <view_name>
```

`REFRESH MATERIALIZED_VIEW <view_name>` is accepted as well. The statement returns `OK` when the refresh succeeded and
an exception when it failed. There are no options: the refresh is always a full recomputation, whatever
`REFRESH INCREMENTAL` or `REFRESH FULL` the view was created with.

## Examples {#examples}

```sql
CREATE DATABASE docs_refresh;
USE docs_refresh;
CREATE TABLE tickets (id Int64, team String, open Int64);
INSERT INTO tickets VALUES (1, 'billing', 1), (2, 'billing', 1), (3, 'infra', 0);
CREATE MATERIALIZED VIEW open_by_team AS
  SELECT team, SUM(open) AS open_tickets FROM tickets GROUP BY team;
INSERT INTO tickets VALUES (4, 'infra', 1);
SELECT * FROM open_by_team ORDER BY team;
```

```result
team     open_tickets
-------  ------------
billing  2
infra    0
(2 rows)
```

The insert is not visible yet. Refresh, and read again:

```sql
REFRESH MATERIALIZED VIEW open_by_team;
SELECT * FROM open_by_team ORDER BY team;
```

```result
team     open_tickets
-------  ------------
billing  2
infra    1
(2 rows)
```

### Refresh on a schedule {#schedule-example}

A view with `REFRESH MANUAL` (the default) changes only when you run the statement above. To refresh every minute
instead, set an interval with `ALTER MATERIALIZED VIEW`; to stop, set `MANUAL` again:

```sql
ALTER MATERIALIZED VIEW open_by_team SET REFRESH EVERY 1 MINUTES;
ALTER MATERIALIZED VIEW open_by_team SET REFRESH MANUAL;
```

## The scheduler {#scheduler}

The server starts one background thread, the materialized view scheduler, when it starts. The thread wakes up once per
second (the tick) and checks every materialized view in every database.

A view is due when its interval is not zero and at least that many seconds have passed since its **last refresh
attempt**. The creation of the view, and an `ALTER MATERIALIZED VIEW ... AS`, count as an attempt. Setting an interval
does not: if the view's last attempt is already older than the new interval, the view is due at the next tick. For each
due view the scheduler:

1. takes the server's global execution lock, so one view is refreshed at a time and a long refresh delays running
   queries by at most that one view;
2. looks at the view again, because it may have been dropped, switched to `MANUAL` or refreshed by hand since the
   list was built;
3. runs the same refresh as `REFRESH MATERIALIZED VIEW`, with the view's own database as the current database.

Consequences:

- An interval of `n` seconds is a minimum. A refresh starts at the first tick after `n` seconds have passed, so up to
  about one second later, plus the time the other due views ahead of it take.
- A manual `REFRESH` counts as an attempt and moves the next scheduled refresh `n` seconds later.
- A view whose refresh keeps failing is retried at its interval, not on every tick. The schedule counts from the last
  attempt, successful or not.
- A scheduled refresh that fails is not reported to any client. It is recorded on the view (`status`, `last_error`
  and the counters in [`SHOW MATERIALIZED VIEW STATUS` and `METRICS`](/docs/sql-reference/views/show-views#status)) and
  written to the server's standard error.
- The interval survives a restart, because the `ALTER` is in the DDL journal; the timing restarts at the server start
  (see [Durability](/docs/sql-reference/views/materialized-views#durability)).

## Behaviour {#behaviour}

### What a refresh does {#what-it-does}

1. Resolves the view's stored table and runs the definition.
2. Replaces every stored row with the result. The columns are those the definition produces now. The
   definition itself is not changed: only `ALTER MATERIALIZED VIEW ... AS` changes it.
3. Records the attempt: the time, the duration in milliseconds and the outcome.

On success the status is `ACTIVE`, `last_refreshed_at` is now and `last_error` is empty. On failure the exception
reaches the caller, the status becomes `DEGRADED`, `last_error` holds the message, `last_refreshed_at` stays at the
last success and the old rows stay in place. The next successful refresh clears the error.

Each attempt, successful or not, increments the `refreshes` counter, and each failure also increments
`failed_refreshes`. The population when the view is created is not counted.

### Refreshing views that depend on views {#chains}

A refresh runs the view's own query only. A materialized view over another materialized view reads the other view's
stored rows, so refresh the upstream view first, then the one above it.

## Errors {#errors}

The view does not exist, or the name belongs to a table:

```sql error="Unknown materialized view: no_such_view"
REFRESH MATERIALIZED VIEW no_such_view;
```

```sql error="Unknown materialized view: tickets"
REFRESH MATERIALIZED VIEW tickets;
```

A table the definition reads was dropped. The exception comes from the query, the view becomes `DEGRADED`, and the old
rows remain readable:

```sql error="Unknown table: sources"
CREATE TABLE sources (k String);
INSERT INTO sources VALUES ('a');
CREATE MATERIALIZED VIEW source_keys AS SELECT k FROM sources;
DROP TABLE sources;
REFRESH MATERIALIZED VIEW source_keys;
```

```sql
SELECT * FROM source_keys;
```

```result
k
-
a
(1 row)
```

Recreating the table and refreshing again makes the view healthy:

```sql
CREATE TABLE sources (k String);
INSERT INTO sources VALUES ('b');
REFRESH MATERIALIZED VIEW source_keys;
SELECT * FROM source_keys;
```

```result
k
-
b
(1 row)
```

`REFRESH` is for materialized views only. Pointing it at anything else is a syntax error:

```sql error="expected MATERIALIZED VIEW after REFRESH"
REFRESH TABLE tickets;
```

## See also {#see-also}

- [Materialized views](/docs/sql-reference/views/materialized-views)
- [`SHOW MATERIALIZED VIEWS`, `STATUS` and `METRICS`](/docs/sql-reference/views/show-views)
