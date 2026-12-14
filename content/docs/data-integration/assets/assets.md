---
title: "Create and materialize assets"
sidebar_label: "Create and materialize"
sidebar_position: 2
description: "Define an asset as a query, build it in dependency order, and inspect its lineage and history."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE [OR REPLACE] [SOURCE] ASSET [IF NOT EXISTS] <name>
    [MATERIALIZE AS { TABLE | REPLACE | APPEND | VIEW | INCREMENTAL KEY (<column> [, ...]) }]
    [PARTITIONED BY {HOUR | DAY | WEEK | MONTH} (<column>)] [MAPPING <upstream> {SAME | LAST | WINDOW(<a>, <b>)}] ...
    [ENGINE [=] <engine>] [FROM CONNECTOR <connector.resource>]
    [OWNER '<owner>'] [GROUP '<group>'] [TAGS ('<tag>' [, ...])]
    AS SELECT ...

DROP ASSET [IF EXISTS] <name>
SHOW ASSETS
DESCRIBE ASSET <name>

MATERIALIZE ASSET <name> [WITH UPSTREAM | WITH DOWNSTREAM] [CONCURRENCY <n>] [TIMEOUT '<duration>']
MATERIALIZE GROUP <group> [CONCURRENCY <n>] [TIMEOUT '<duration>']
EXPLAIN MATERIALIZE ASSET <name> [WITH UPSTREAM | WITH DOWNSTREAM]
```

| Strategy | What `MATERIALIZE` does |
|---|---|
| `TABLE` (default) | Replaces the table's contents with the query result, atomically. Creates the table on the first run. |
| `REPLACE` | Same as `TABLE`. |
| `APPEND` | Inserts the query result into the existing table. |
| `INCREMENTAL KEY (k)` | Inserts the result, updating rows whose key already exists. |
| `VIEW` | Creates or replaces a view. |

## Examples {#examples}

```sql
CREATE DATABASE docs_assets;
USE docs_assets;
CREATE TABLE orders (id Int64, amount Float64, region String) ENGINE = Memory;
INSERT INTO orders VALUES (1, 10.5, 'eu'), (2, 20.0, 'us'), (3, 5.0, 'eu');
CREATE ASSET revenue MATERIALIZE AS TABLE AS SELECT region, sum(amount) AS total FROM orders GROUP BY region;
CREATE ASSET big_regions MATERIALIZE AS TABLE AS SELECT region FROM revenue WHERE total > 15;
SHOW ASSETS;
```

The dependency of `big_regions` on `revenue`, and of `revenue` on `orders`, was read from the queries. Build an asset with everything it depends on:

```sql
USE docs_assets;
MATERIALIZE ASSET big_regions WITH UPSTREAM;
```

`WITH UPSTREAM` builds the upstream assets first, `WITH DOWNSTREAM` builds the assets that read this one. A plain `MATERIALIZE ASSET x` builds only `x`.

```sql
USE docs_assets;
SELECT * FROM big_regions;
```

See what will run, without running it:

```sql
USE docs_assets;
EXPLAIN MATERIALIZE ASSET big_regions WITH UPSTREAM;
```

The plan has one row per unit: `step`, `asset`, `partition`, `strategy`, `level` and `depends_on`. Units of one `level` can run together.

```sql
USE docs_assets;
DESCRIBE ASSET big_regions;
```

## Behaviour {#behaviour}

- **Lineage.** `DROP ASSET` removes the definition only; the table stays. It is refused while another asset reads the one you drop. A definition that would make a cycle is refused at `CREATE`, with the path in the message.
- **Source assets.** `CREATE SOURCE ASSET name [FROM CONNECTOR c.r]` declares something that is observed, not built. It appears in lineage, cannot be materialized, and has no query.
- **Failures.** In one statement, an asset whose upstream failed is `SKIPPED` (`upstream X did not succeed`); independent assets carry on. The statement then fails with the first failure in plan order. Every unit is in `system.materializations`.
- **Parallelism.** Units run on up to `CONCURRENCY` threads (default 4, at most 32) as soon as everything they wait for has succeeded. Queries run in parallel; creating and writing tables is serialised.
- **Privileges.** `MATERIALIZE` is a privilege per asset, plus `SELECT` on every relation the query reads.
- **Persistence.** Definitions survive a restart (they are journaled with the other DDL). Run history is stored (see [system tables](./system-tables.md)).
- **Groups.** `GROUP '<g>'` on `CREATE ASSET` lets `MATERIALIZE GROUP <g>` build all its members and what they need.

## Errors {#errors}

```sql error="Unknown asset"
USE docs_assets;
MATERIALIZE ASSET no_such_asset;
```

```sql error="already exists"
USE docs_assets;
CREATE ASSET revenue MATERIALIZE AS TABLE AS SELECT region FROM orders;
```

## See also {#see-also}

[Partitions and backfills](./partitions.md), [Checks](./checks.md), [System tables](./system-tables.md).
