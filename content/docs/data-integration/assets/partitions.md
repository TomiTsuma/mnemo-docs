---
title: "Partitions, backfills and mappings"
sidebar_label: "Partitions and backfills"
sidebar_position: 3
description: "Build an asset one time slice at a time, backfill a range of slices in the background, and say which upstream slices each slice reads."
doc_type: reference
---

A partitioned asset keeps one slice of a table per time period. Re-running a slice replaces only that slice, so a slice can be rebuilt, retried or backfilled without touching the others.

## Syntax {#syntax}

```syntax
CREATE ASSET <name> MATERIALIZE AS TABLE
    PARTITIONED BY {HOUR | DAY | WEEK | MONTH} (<column>)
    [MAPPING <upstream> {SAME | LAST | WINDOW(<from> [<unit>], <to> [<unit>])}] ...
    AS SELECT ... WHERE <column> >= partition_start() AND <column> < partition_end()

MATERIALIZE ASSET <name> PARTITION '<key>' [WITH UPSTREAM | WITH DOWNSTREAM]
BACKFILL ASSET <name> FROM '<key>' TO '<key>' [FAILED ONLY] [CONCURRENCY <n>]
CANCEL BACKFILL '<backfill id>'
SHOW PARTITIONS OF <name> [FROM '<key>' TO '<key>']
```

Partition keys are `YYYY-MM-DD` for `DAY`, `YYYY-MM-DDTHH` for `HOUR`, `YYYY-MM` for `MONTH`, and the Monday (ISO week) as `YYYY-MM-DD` for `WEEK`.

| Function in the asset's query | Value |
|---|---|
| `partition_key()` | the key of the slice being built |
| `partition_start()`, `partition_end()` | its bounds, start inclusive, end exclusive, in the key's format |
| `upstream_partition_start('<asset>')`, `upstream_partition_end('<asset>')` | the window of the named upstream's slices this slice reads (see mappings) |

These functions are valid only while a slice is being built.

## Examples {#examples}

```sql
CREATE DATABASE docs_parts;
USE docs_parts;
CREATE TABLE events (day String, v Int64) ENGINE = Memory;
INSERT INTO events VALUES ('2026-12-01', 1), ('2026-12-01', 2), ('2026-12-02', 5), ('2026-12-03', 7);
CREATE ASSET daily MATERIALIZE AS TABLE PARTITIONED BY DAY (day) AS
    SELECT day, sum(v) AS total FROM events WHERE day = partition_key() GROUP BY day;
MATERIALIZE ASSET daily PARTITION '2026-12-01';
MATERIALIZE ASSET daily PARTITION '2026-12-02';
SELECT * FROM daily ORDER BY day;
```

Running a slice again replaces that slice only. `SHOW PARTITIONS OF` lists the state of each slice in a range, including slices that were never built:

```sql
USE docs_parts;
SHOW PARTITIONS OF daily FROM '2026-12-01' TO '2026-12-04';
```

### Backfill {#backfill}

`BACKFILL` builds a range in the background and returns at once with a `backfill_id`. A slice that fails is recorded and the job goes on; the job ends `FAILED` if any slice did. `FAILED ONLY` rebuilds only the slices whose latest run failed. `CANCEL BACKFILL` lets slices in flight finish and starts no more.

```sql
USE docs_parts;
BACKFILL ASSET daily FROM '2026-12-01' TO '2026-12-03' CONCURRENCY 2;
```

```sql
USE docs_parts;
SELECT asset, status FROM system.backfills WHERE asset = 'docs_parts.daily';
```

A backfill is one row in `system.runs` and one materialization per slice. One backfill runs per asset at a time, and a backfill survives a server restart: unfinished backfills resume.

### Mappings {#mappings}

By default (`SAME`) a slice reads the upstream slices that overlap it, so a daily asset reads the same day and a weekly asset over a daily one reads the seven days of its week. Declare another rule after `PARTITIONED BY`:

| Mapping | Slice reads |
|---|---|
| `SAME` | the upstream slices that overlap it |
| `LAST` | the newest upstream slice that finished before this slice ends |
| `WINDOW(a, b)` | the upstream slices from `a` to `b` relative to this slice (`WINDOW(-6 DAYS, 0 DAYS)` is a trailing week) |

```sql
USE docs_parts;
CREATE ASSET weekly MATERIALIZE AS TABLE PARTITIONED BY WEEK (week) AS
    SELECT partition_key() AS week, sum(total) AS total, count(*) AS days FROM daily
    WHERE day >= upstream_partition_start('daily') AND day < upstream_partition_end('daily');
MATERIALIZE ASSET weekly PARTITION '2026-11-30' WITH UPSTREAM;
SELECT * FROM weekly;
```

Before a slice is built, every upstream slice it reads must already be built (in history or earlier in the same statement); otherwise the statement fails and names the missing slice. `WITH UPSTREAM` and `WITH DOWNSTREAM` follow mappings.

## Behaviour {#behaviour}

- A partitioned asset must use the `TABLE` strategy; a source asset cannot be partitioned.
- One statement builds at most 1000 slices. Use `BACKFILL` for larger ranges.
- Slices of one asset are built one after the other; slices of different assets run in parallel (see [run control](./run-control.md)).
- A partitioned asset is not built by [automation](./automation.md): refresh policies apply to unpartitioned assets, and partitioned ones are driven by backfills.
- [Checks](./checks.md) run on each slice built by `MATERIALIZE`; they do not run on slices built by `BACKFILL`.

## Errors {#errors}

```sql error="partitioned"
USE docs_parts;
MATERIALIZE ASSET daily;
```

## See also {#see-also}

[Create and materialize](./assets.md), [System tables](./system-tables.md).
