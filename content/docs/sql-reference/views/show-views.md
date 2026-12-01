---
title: "SHOW VIEWS and DESCRIBE"
sidebar_label: "SHOW and DESCRIBE"
sidebar_position: 6
description: "List views and materialized views, check how fresh and healthy a materialized view is, and read the columns of a view."
doc_type: reference
---

These statements inspect the views of the current database. They only read the catalog; none of them runs a view's
query, refreshes a view or changes anything.

## Syntax {#syntax}

```syntax
SHOW VIEWS
SHOW MATERIALIZED VIEWS
SHOW MATERIALIZED VIEW STATUS
SHOW MATERIALIZED VIEW METRICS
DESCRIBE VIEW <view_name>
DESCRIBE MATERIALIZED VIEW <view_name>
```

Accepted spellings:

| Statement | Also accepted |
|---|---|
| `SHOW VIEWS` | `SHOW VIEW` |
| `SHOW MATERIALIZED VIEWS` | `SHOW MATERIALIZED_VIEWS`, `SHOW MATERIALIZED VIEW`, `SHOW MATERIALIZED_VIEW` |
| `SHOW MATERIALIZED VIEW STATUS` | `SHOW MATERIALIZED_VIEW STATUS` |
| `SHOW MATERIALIZED VIEW METRICS` | `SHOW MATERIALIZED_VIEW METRICS` |
| `DESCRIBE ...` | `DESC ...` |

`STATUS` and `METRICS` need the singular `VIEW`. `SHOW MATERIALIZED VIEWS STATUS` and `SHOW MATERIALIZED VIEW STATUS`
are syntax errors. For lineage, see [`SHOW VIEW LINEAGE`](/docs/sql-reference/views/view-lineage).

All lists are sorted by name and cover the current database only.

## Examples {#examples}

```sql
CREATE DATABASE docs_show_views;
USE docs_show_views;
CREATE TABLE sales (id Int64, region String, amount Float64);
INSERT INTO sales VALUES (1, 'eu', 10.0), (2, 'eu', 5.0), (3, 'us', 7.0);
CREATE VIEW eu_sales AS SELECT id, amount FROM sales WHERE region = 'eu';
CREATE VIEW all_sales AS SELECT * FROM sales;
CREATE MATERIALIZED VIEW revenue_by_region AS
  SELECT region, SUM(amount) AS total FROM sales GROUP BY region;
CREATE MATERIALIZED VIEW sales_count AS SELECT COUNT(*) AS n FROM sales;
ALTER MATERIALIZED VIEW sales_count SET REFRESH EVERY 1 HOURS;
SHOW VIEWS;
```

```result
name
---------
all_sales
eu_sales
(2 rows)
```

`SHOW VIEWS` returns one column, `name`, and lists views only, not materialized views. `SHOW TABLES` is the other way
around: it does not list views, but it does list materialized views, because their rows live in a table.

```sql
SHOW MATERIALIZED VIEWS;
```

The result has a time that varies from run to run, so here it is as a sample (times are UTC):

```text
name               status  refresh    refresh_interval_seconds  last_refreshed_at    last_error
-----------------  ------  ---------  ------------------------  -------------------  ----------
revenue_by_region  ACTIVE  MANUAL     0                         2026-12-01 08:15:15
sales_count        ACTIVE  SCHEDULED  3600                      2026-12-01 08:15:15
```

| Column | Meaning |
|---|---|
| `name` | The view. |
| `status` | `ACTIVE`, or `DEGRADED` while the latest refresh attempt is failing. |
| `refresh` | `MANUAL` when the interval is 0, otherwise `SCHEDULED`. |
| `refresh_interval_seconds` | The interval in seconds, `0` for manual. |
| `last_refreshed_at` | The last successful refresh, or the creation time, as `YYYY-MM-DD HH:MM:SS` in UTC. |
| `last_error` | The error of the latest failed attempt; empty when the latest attempt succeeded. |

### Status {#status}

```sql
SHOW MATERIALIZED VIEW STATUS;
```

Sample output:

```text
name               status  last_refreshed_at    last_attempt_at      staleness_seconds  last_error  dependencies
-----------------  ------  -------------------  -------------------  -----------------  ----------  ------------
revenue_by_region  ACTIVE  2026-12-01 08:15:15  2026-12-01 08:15:15  34                             sales
sales_count        ACTIVE  2026-12-01 08:15:15  2026-12-01 08:15:15  34                             sales
```

| Column | Meaning |
|---|---|
| `name`, `status`, `last_error` | As in `SHOW MATERIALIZED VIEWS`. |
| `last_refreshed_at` | The last successful refresh. |
| `last_attempt_at` | The last refresh attempt, successful or not. Equal to `last_refreshed_at` unless the latest attempt failed. |
| `staleness_seconds` | Seconds between `last_refreshed_at` and now. It grows whether or not the base tables changed: the server does not know whether they did. |
| `dependencies` | The tables and views the query reads, comma-separated. |

A view with a failing refresh looks like this, with the failure in `last_error` and the staleness growing from the
last good refresh:

```text
name   status    last_refreshed_at    last_attempt_at      staleness_seconds  last_error              dependencies
-----  --------  -------------------  -------------------  -----------------  ----------------------  ------------
mvt    DEGRADED  2026-12-01 08:15:50  2026-12-01 08:15:50  0                  Unknown table: tmpbase  tmpbase
```

### Metrics {#metrics}

```sql
REFRESH MATERIALIZED VIEW revenue_by_region;
SHOW MATERIALIZED VIEW METRICS;
```

Sample output after one refresh:

```text
name               refreshes  failed_refreshes  last_refresh_ms  avg_refresh_ms  refresh_interval_seconds  rows  bytes
-----------------  ---------  ----------------  ---------------  --------------  ------------------------  ----  -----
revenue_by_region  1          0                 0                0               0                         2     28
sales_count        0          0                 0                0               3600                      1     8
```

| Column | Meaning |
|---|---|
| `refreshes` | Refresh attempts since the view was created or the server started, whichever is later. Counts scheduled and manual attempts, successful or not. The population at creation is not an attempt. |
| `failed_refreshes` | How many of those failed. |
| `last_refresh_ms` | Duration of the latest attempt in milliseconds. |
| `avg_refresh_ms` | Total refresh time divided by `refreshes`, rounded down; `0` before the first attempt. |
| `refresh_interval_seconds` | As above. |
| `rows` | Rows in the stored table now. |
| `bytes` | The size of the stored table in bytes, as the storage reports it. |

The counters are kept in memory only and restart from zero when the server restarts. The statement does not report how
often a view is read or how much time it saves, because queries are never rewritten onto a materialized view.

### DESCRIBE {#describe}

`DESCRIBE VIEW` returns the columns of the view and their types, in the order the query produces them.

```sql
DESCRIBE VIEW eu_sales;
```

```result
name    type
------  -------
id      Int64
amount  Float64
(2 rows)
```

`SELECT *` is expanded when the statement runs, so `DESCRIBE VIEW all_sales` always shows the base table's current
columns:

```sql
DESCRIBE VIEW all_sales;
```

```result
name    type
------  -------
id      Int64
region  String
amount  Float64
(3 rows)
```

```sql
DESCRIBE MATERIALIZED VIEW revenue_by_region;
```

```result
name    type
------  -------
region  String
total   Float64
(2 rows)
```

`DESCRIBE MATERIALIZED VIEW` returns zero rows, not an error, for a name that is not a materialized view. `DESCRIBE
VIEW` raises an exception for a name that is not a view.

## Behaviour {#behaviour}

- The definition of a view is not shown by any statement. The catalog keeps it as a parsed query, and there is no
  `SHOW CREATE VIEW`: `SHOW CREATE` accepts only `TABLE`.
- Per-view detail comes from these statements and from [`SHOW VIEW LINEAGE`](/docs/sql-reference/views/view-lineage).

## Errors {#errors}

```sql error="Unknown view: no_such_view"
DESCRIBE VIEW no_such_view;
```

`STATUS` and `METRICS` need the singular `VIEW`:

```sql error="unexpected token 'STATUS' after the end of the statement"
SHOW MATERIALIZED VIEWS STATUS;
```

```sql error="unknown SHOW subject 'MATERIALIZED_VIEW_STATUS'"
SHOW MATERIALIZED_VIEW_STATUS;
```

## See also {#see-also}

- [`CREATE VIEW`](/docs/sql-reference/views/create-view)
- [Materialized views](/docs/sql-reference/views/materialized-views)
- [`REFRESH MATERIALIZED VIEW`](/docs/sql-reference/views/refresh)
- [View lineage](/docs/sql-reference/views/view-lineage)
