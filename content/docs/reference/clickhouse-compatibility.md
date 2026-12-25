---
title: "ClickHouse compatibility"
sidebar_position: 5
description: "Which ClickHouse SQL and HTTP behaviours Mnemosyne accepts, and where it differs."
doc_type: reference
---

## Scope {#scope}

Mnemosyne can serve as the warehouse behind tools written for ClickHouse's HTTP interface. This page lists what is accepted and where behaviour differs. It is not a claim of full ClickHouse compatibility.

The features marked **next release** are on the Mnemosyne `main` line but not in the `0.1.0-rc5` image. Their examples are shown with `no-run`, because the verification container is built from a published image that does not have them yet. They were run by hand against a development build; the page is re-verified when the next image ships.

## NULL values {#null-values}

`Nullable(T)` stores a value column plus a hidden null mask. `NULL` in `VALUES` is a real NULL, and the string `'NULL'` stays a string. **Next release.**

```sql no-run
CREATE DATABASE docs_null;
USE docs_null;
CREATE TABLE people (id Int64, nickname Nullable(String)) ENGINE = Part;
INSERT INTO people VALUES (1, 'ada'), (2, NULL);
SELECT id FROM people WHERE nickname IS NULL;
```

Differences: `ORDER BY` puts NULL first when ascending. `ALTER` cannot add or modify a `Nullable` column, and a `Nullable` column cannot be a keyed-table key or an `ON CONFLICT` target.

## Arrays {#arrays}

`Array(T)` columns are stored as JSON text. Literals use `[...]`, subscripts are 1-based, and the functions `has`, `arrayStringConcat`, `arrayLength` and `arrayJoin` (as a select item) are supported. **Next release.**

```sql no-run
CREATE DATABASE docs_arr;
USE docs_arr;
CREATE TABLE posts (id Int64, tags Array(String)) ENGINE = Part;
INSERT INTO posts VALUES (1, ['a', 'b']);
SELECT id, arrayJoin(tags) FROM posts;
```

There is no `ARRAY JOIN` clause; use `arrayJoin` in the select list.

## Keyed tables {#keyed-tables}

`ENGINE = ReplacingMergeTree[(version)] ORDER BY key` creates a table whose reads return one row per key: the highest version, the later row on a tie. `OPTIMIZE TABLE t FINAL` compacts the stored rows. `SummingMergeTree` and `AggregatingMergeTree` are accepted but behave as plain tables (they do not merge). Other ClickHouse engines are refused. **Next release.**

## Materialized views {#materialized-views}

`CREATE MATERIALIZED VIEW v TO target AS SELECT ... FROM source` runs the select over each batch inserted into `source` and appends the result to `target`. Not supported: `POPULATE`, the `ENGINE`/inner-table form, joins, subqueries and `UNION` in the view. Cascades stop at depth 8. Rows inserted before the view existed are not back-filled. **Next release.**

## Aggregate states {#aggregate-states}

`sumState`, `countState` and the other `xState` functions produce a text state; `xMerge` combines them; `AggregateFunction(...)` columns are stored as `String` and `SimpleAggregateFunction(f, T)` as `T`. The state format is Mnemosyne's own, not ClickHouse's binary format, so states cannot be exchanged between the two systems. **Next release.**

## Bulk insert formats {#bulk-insert-formats}

`INSERT INTO t [(cols)] FORMAT JSONEachRow | CSV | CSVWithNames | TSV | TSVWithNames`, with the rows after the first line of the request body. Anything else, including `Parquet`, is refused with an error. The whole body counts against the request size limit. **Next release.**

```bash
curl -u admin:$PASSWORD --data-binary $'INSERT INTO events FORMAT JSONEachRow\n{"id": 1}\n{"id": 2}\n' http://localhost:1143/query
```

## System tables and query identity {#system-tables}

`system.query_log` keeps the last `MNEMO_QUERY_LOG_ENTRIES` statements in memory (lost on restart). `currentQueryID` and `queryID` return the id of the running statement; send your own with the `query_id` URL parameter or the `X-Mnemo-Query-Id` header. Responses carry real `bytes_read` and `bytes_written`. `system.materialized_views` lists the views above. **Next release.**

## Not supported {#not-supported}

- `Parquet` and other binary input formats.
- `dictGet*`, `cityHash64`, `sipHash64`.
- `information_schema.columns` and `information_schema.tables`.
- The ClickHouse native TCP protocol; only HTTP.
- Merging engines that actually merge in the background (`SummingMergeTree`, `AggregatingMergeTree`, `CollapsingMergeTree`).
