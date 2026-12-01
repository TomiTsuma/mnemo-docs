---
title: "Views and materialized views"
sidebar_label: "Views and materialized views"
sidebar_position: 7
description: "Views, materialized views, refresh and lineage."
doc_type: overview
---

A view gives a name to a `SELECT`. Two kinds exist, and the difference is when the query runs.

| | View | Materialized view |
|---|---|---|
| Created with | `CREATE VIEW` | `CREATE MATERIALIZED VIEW` |
| Query runs | on every read | at creation, and on every refresh |
| Rows stored | none | yes, in a table of the same name |
| Freshness | always current | as of the last refresh |
| Changed with | `ALTER VIEW ... AS` | `ALTER MATERIALIZED VIEW ... AS` or `SET REFRESH` |

Both kinds can read tables, views and materialized views, so they can be stacked. Both are defined per database,
named without a database prefix, and share the namespace of tables. Their definitions are written to a journal that
the server replays at startup, so they survive a restart, provided the tables they read exist at that moment.

```mermaid
flowchart LR
    T[(base tables)] -->|every read| V[view]
    T -->|CREATE, REFRESH,<br/>scheduler| M[(materialized view<br/>stored rows)]
    V --> Q[query]
    M --> Q
```

A short example of each, in a database of its own:

```sql
CREATE DATABASE docs_views_overview;
USE docs_views_overview;
CREATE TABLE sales (id Int64, region String, amount Float64);
INSERT INTO sales VALUES (1, 'eu', 10.0), (2, 'eu', 5.0), (3, 'us', 7.0);
CREATE VIEW eu_sales AS SELECT id, amount FROM sales WHERE region = 'eu';
CREATE MATERIALIZED VIEW revenue_by_region AS
  SELECT region, SUM(amount) AS total FROM sales GROUP BY region;
INSERT INTO sales VALUES (4, 'eu', 1.0);
SELECT COUNT(*) AS rows_now FROM eu_sales;
```

```result
rows_now
--------
3
(1 row)
```

The view sees the new row. The materialized view does not, until it is refreshed:

```sql
SELECT * FROM revenue_by_region ORDER BY region;
```

```result
region  total
------  -----
eu      15
us      7
(2 rows)
```

## Pages {#pages}

| Page | What it covers |
|---|---|
| [`CREATE VIEW`](/docs/sql-reference/views/create-view) | Defining a view, column naming, what is checked at creation, errors. |
| [`ALTER VIEW` and `DROP VIEW`](/docs/sql-reference/views/alter-and-drop-view) | Replacing a definition with dependency checks, removing a view. |
| [Materialized views](/docs/sql-reference/views/materialized-views) | `CREATE`, `ALTER` and `DROP MATERIALIZED VIEW`, every clause, staleness, what is persisted, limitations. |
| [`REFRESH MATERIALIZED VIEW`](/docs/sql-reference/views/refresh) | Manual refresh and the background scheduler. |
| [`SHOW VIEW LINEAGE`](/docs/sql-reference/views/view-lineage) | What a view reads, directly and through other views. |
| [`SHOW VIEWS` and `DESCRIBE`](/docs/sql-reference/views/show-views) | Listing views, refresh status and metrics, view columns. |

## Things to know first {#know-first}

- A view does not stop you from dropping a table it reads. The view then fails when read, `SHOW VIEW LINEAGE` marks
  the missing source as `MISSING`, and after a restart the view is gone until the table exists again at a restart.
- `CREATE OR REPLACE VIEW` and `CREATE OR REPLACE MATERIALIZED VIEW` parse but do not replace; use `ALTER`.
- `REFRESH INCREMENTAL` and `REFRESH FULL` are recorded, but every refresh recomputes the whole view, and
  `REFRESH EVERY` in `CREATE MATERIALIZED VIEW` does not schedule anything: use `ALTER MATERIALIZED VIEW ... SET REFRESH EVERY`.
- Reading and exporting a materialized view returns its stored rows, which can be out of date.
