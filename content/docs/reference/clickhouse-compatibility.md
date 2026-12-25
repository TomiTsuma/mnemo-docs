---
title: "ClickHouse compatibility"
sidebar_position: 5
description: "Which ClickHouse SQL and HTTP behaviours Mnemosyne accepts, and where it differs."
doc_type: reference
---

## Scope {#scope}

Mnemosyne can serve as the warehouse behind tools written for ClickHouse's HTTP interface. This page lists what is accepted and where behaviour differs. It is not a claim of full ClickHouse compatibility.

The features marked **0.1.0-rc6** or **0.1.0-rc7** are not in earlier images. Their `sql` examples were verified against the `0.1.0-rc7` image.

## NULL values {#null-values}

`Nullable(T)` stores a value column plus a hidden null mask. `NULL` in `VALUES` is a real NULL, and the string `'NULL'` stays a string. **0.1.0-rc6.**

```sql
CREATE DATABASE docs_null;
USE docs_null;
CREATE TABLE people (id Int64, nickname Nullable(String)) ENGINE = Part;
INSERT INTO people VALUES (1, 'ada'), (2, NULL);
SELECT id FROM people WHERE nickname IS NULL;
```

Differences: `ORDER BY` puts NULL first when ascending. `ALTER` cannot add or modify a `Nullable` column, and a `Nullable` column cannot be a keyed-table key or an `ON CONFLICT` target.

## Arrays {#arrays}

`Array(T)` columns are stored as JSON text. Literals use `[...]`, subscripts are 1-based, and the functions `has`, `arrayStringConcat`, `arrayLength` and `arrayJoin` (as a select item) are supported. **0.1.0-rc6.**

```sql
CREATE DATABASE docs_arr;
USE docs_arr;
CREATE TABLE posts (id Int64, tags Array(String)) ENGINE = Part;
INSERT INTO posts VALUES (1, ['a', 'b']);
SELECT id, arrayJoin(tags) FROM posts;
```

`FROM t ARRAY JOIN arr [AS x]` is accepted and means the same as `arrayJoin(arr) AS x` in the select list, so `x` (or `arr`, without an alias) must also appear in the select list as a plain column. A row whose array is empty disappears. `LEFT ARRAY JOIN` and several arrays in one clause are refused. **0.1.0-rc7.**

```sql
SELECT id, tag FROM posts ARRAY JOIN tags AS tag ORDER BY tag;
```

## JSON columns {#json-columns}

A column of type `JSON` is stored as `String`: the document is kept as text and read with `JSONExtractString`, `JSONExtractInt`, `JSONHas` and the other `JSON*` functions. Sub-column paths (`col.path`) and `JSON(...)` parameters are not supported, and the text is not checked when it is inserted. **0.1.0-rc7.**

```sql
CREATE TABLE docs (id Int64, doc JSON) ENGINE = Part;
INSERT INTO docs VALUES (1, '{"a": 7, "b": "x"}');
SELECT JSONExtractInt(doc, 'a'), JSONHas(doc, 'b') FROM docs;
```

## Dictionaries and hashes {#dictionaries-and-hashes}

`dictGet('db.dict', 'attr', key)`, `dictGetOrDefault('db.dict', 'attr', key, default)` and `dictHas('db.dict', key)` read a table of the `Dictionary` engine, whose first column is the key. A key that is missing is an error for `dictGet`. `sipHash64(text)` is SipHash-2-4 with a zero key, as ClickHouse's one-argument form. `cityHash64` is not supported. **0.1.0-rc7.**

```sql
CREATE TABLE countries (code String, name String) ENGINE = Dictionary;
INSERT INTO countries VALUES ('KE', 'Kenya');
SELECT dictGet('countries', 'name', 'KE'), dictGetOrDefault('countries', 'name', 'ZZ', 'unknown'), dictHas('countries', 'KE');
SELECT sipHash64('abc');
```

## Keyed tables {#keyed-tables}

`ENGINE = ReplacingMergeTree[(version)] ORDER BY key` creates a table whose reads return one row per key: the highest version, the later row on a tie. `OPTIMIZE TABLE t FINAL` compacts the stored rows. `SummingMergeTree` and `AggregatingMergeTree` are accepted but behave as plain tables (they do not merge). Other ClickHouse engines are refused. **0.1.0-rc6.**

## Materialized views {#materialized-views}

`CREATE MATERIALIZED VIEW v TO target AS SELECT ... FROM source` runs the select over each batch inserted into `source` and appends the result to `target`. Not supported: `POPULATE`, the `ENGINE`/inner-table form, joins, subqueries and `UNION` in the view. Cascades stop at depth 8. Rows inserted before the view existed are not back-filled. **0.1.0-rc6.**

## Aggregate states {#aggregate-states}

`sumState`, `countState` and the other `xState` functions produce a text state; `xMerge` combines them; `AggregateFunction(...)` columns are stored as `String` and `SimpleAggregateFunction(f, T)` as `T`. The state format is Mnemosyne's own, not ClickHouse's binary format, so states cannot be exchanged between the two systems. **0.1.0-rc6.**

## Bulk insert formats {#bulk-insert-formats}

`INSERT INTO t [(cols)] FORMAT JSONEachRow | CSV | CSVWithNames | TSV | TSVWithNames`, with the rows after the first line of the request body. Anything else, including `Parquet`, is refused with an error. The whole body counts against the request size limit. **0.1.0-rc6.**

```bash
curl -u admin:$PASSWORD --data-binary $'INSERT INTO events FORMAT JSONEachRow\n{"id": 1}\n{"id": 2}\n' http://localhost:1143/query
```

## System tables and query identity {#system-tables}

`system.query_log` keeps the last `MNEMO_QUERY_LOG_ENTRIES` statements in memory (lost on restart). `currentQueryID` and `queryID` return the id of the running statement; send your own with the `query_id` URL parameter or the `X-Mnemo-Query-Id` header. Responses carry real `bytes_read` and `bytes_written`. `system.materialized_views` lists the views above. **0.1.0-rc6.**

## Not supported {#not-supported}

- `Parquet` and other binary input formats.
- `cityHash64`.
- The ClickHouse native TCP protocol; only HTTP.
- Merging engines that actually merge in the background (`SummingMergeTree`, `AggregatingMergeTree`, `CollapsingMergeTree`).
