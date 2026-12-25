---
title: "Database time travel (RESTORE DATABASE)"
sidebar_label: "Database time travel"
sidebar_position: 70
description: "Keep the history of a whole database, in any table engine, and restore it to an earlier time with RESTORE DATABASE."
doc_type: reference
---

Available from **0.1.0-rc8**. Database time travel keeps the history of **every table of one database**, whatever its engine (`Part`, `File`, `Row`,
`LSM`, `TimeSeries`, `Memory`, `Dictionary`), and restores the whole database to an earlier time in one statement. It is
off until you switch it on for a database; a database that never switched it on pays nothing.

To read one `Part` table at an earlier version without restoring anything, see [Time travel: AS OF](./select/time-travel.md).
`RESTORE TABLE` for a single `Part` table is in [Part table administration](../table-engines/part-administration.md).

## Syntax {#syntax}

```syntax
ENABLE TIME TRAVEL ON DATABASE <database> [CHECKPOINT EVERY <n> {MINUTES | HOURS | DAYS}] [RETENTION <n> {MINUTES | HOURS | DAYS}]
DISABLE TIME TRAVEL ON DATABASE <database> [PURGE]
CHECKPOINT DATABASE <database>
SHOW TIME TRAVEL [FOR DATABASE <database>]
RESTORE DATABASE <database> TO TIMESTAMP '<time>' [INTO <target>] [DROP NEW TABLES] [DRY RUN]
```

| Part | Meaning |
|---|---|
| `CHECKPOINT EVERY <n> <unit>` | Take a checkpoint (a full copy of every table) automatically at this interval. Without it, checkpoints are taken only by `CHECKPOINT DATABASE`. |
| `RETENTION <n> <unit>` | How far back a restore can reach. Default 7 days. Must not be shorter than the checkpoint interval. |
| `PURGE` | With `DISABLE`: also delete the kept history. Without it the history stays on disk, but restoring to a time while time travel was off is refused. |
| `'<time>'` | `'YYYY-MM-DD'` or `'YYYY-MM-DD HH:MM:SS'`, read as UTC, whole seconds. |
| `INTO <target>` | Restore into an existing, empty database and leave the source untouched. |
| `DROP NEW TABLES` | In place only: also drop the tables that did not exist at that time. |
| `DRY RUN` | Report what the restore would do and change nothing. |

`ENABLE`, `DISABLE`, `CHECKPOINT` and `RESTORE` need the `ADMIN` privilege; `SHOW TIME TRAVEL` needs `SELECT`.

## What is kept {#what-is-kept}

- Every insert is logged with its rows before the engine writes them.
- A statement that rewrites a table (`UPDATE`, `DELETE`, `TRUNCATE`, `INSERT OVERWRITE`, an upsert) is recorded as the table's new
  state when the statement finishes.
- `CREATE`, `DROP`, `ALTER` and `RENAME` of a table are recorded, with the table's schema and engine.
- Checkpoints copy every table, so a restore starts from the nearest one and adds the logged inserts after it.

History is exact: integers, floats, strings and `NULL` come back as they were.

## Examples {#examples}

Switch time travel on for a database that already holds data. The first checkpoint is taken at once; it is the oldest time
a restore can reach.

```sql
CREATE DATABASE docs_history;
CREATE TABLE docs_history.ledger (id Int64, balance Float64) ENGINE = Part;
INSERT INTO docs_history.ledger VALUES (1, 100.0), (2, 50.0);
ENABLE TIME TRAVEL ON DATABASE docs_history CHECKPOINT EVERY 1 HOURS RETENTION 2 DAYS;
```

```result
database      status   checkpoint_every_seconds  retention_seconds  baseline_lsn
------------  -------  ------------------------  -----------------  ------------
docs_history  enabled  3600                      172800             2
(1 row)
```

Take a checkpoint now, for example before a risky change:

```sql
CHECKPOINT DATABASE docs_history;
```

```result
database      lsn  tables
------------  ---  ------
docs_history  3    1
(1 row)
```

A restore to a time before the history starts is refused. Nothing is restored from the nearest time it has:

```sql error="does not cover"
RESTORE DATABASE docs_history TO TIMESTAMP '2020-01-01 00:00:00';
```

A restore needs a time that lies between your statements, so the following is shown, not run: the time is a literal that
depends on the clock. Name a time after the last statement you want to keep and before the first you want to undo.

```sql no-run
-- what would change, without changing it
RESTORE DATABASE docs_history TO TIMESTAMP '2026-12-25 09:30:00' DRY RUN;

-- into a copy, leaving docs_history as it is
CREATE DATABASE docs_history_copy;
RESTORE DATABASE docs_history TO TIMESTAMP '2026-12-25 09:30:00' INTO docs_history_copy;

-- in place, dropping the tables that were created after that time
RESTORE DATABASE docs_history TO TIMESTAMP '2026-12-25 09:30:00' DROP NEW TABLES;
```

The result has one row per table: `table`, `action` (`overwrite`, `recreate`, `create` or `drop`), `rows`, `note` and
`applied`.

`SHOW TIME TRAVEL` is not run here because its result contains the current time. It lists, per database: whether time travel is
on, the checkpoint interval and retention in seconds, the last log sequence number, how many checkpoints exist, the time of
the last one, the oldest restorable time (`earliest_restorable`), the bytes used and the last error.

```sql no-run
SHOW TIME TRAVEL FOR DATABASE docs_history;
```

## How a restore behaves {#how-a-restore-behaves}

- **All or nothing.** Before any change the restore checks that every table can be rebuilt for that time. If one cannot, the whole
  statement is refused and names the table. This happens, for example, for a table that was being rewritten at that moment by a
  background job and was not yet recorded; a retry a second later, or a different time, works.
- **Tables that did not exist then.** In place, the restore refuses until you add `DROP NEW TABLES`. With `INTO` they are simply not
  created.
- **Tables that exist now and differ.** A table with the same schema is overwritten with the rows of that time. A table whose schema
  or engine changed, or that was dropped, is created again with `CREATE TABLE`.
- **Engine settings.** A checkpoint keeps the schema, the engine and the rows, not settings such as the `ORDER BY`, partitioning
  or `TTL` of a `Part` table. A table that is created again gets the engine's defaults, and the `note` column says so.
- **In place is itself history.** Before changing anything the restore takes a checkpoint, and the changes it makes are logged like
  any other, so you can restore to the time before a restore. If a restore fails half way it is rolled back from that checkpoint; if
  the server stops during one, it finishes the restore when it starts again.
- **Not covered.** A time before the first checkpoint that is still kept, a time while time travel was off, and a time in the
  future are refused.

## Limits {#limits}

- History lives next to the data. It is not a backup.
- Retention can only start at a checkpoint. A database enabled without `CHECKPOINT EVERY` and never checkpointed again keeps its whole
  history; set an interval when the database is written to continuously.
- Users, grants, views, assets and pipelines are not part of the restored state. Only the tables are.
- `Memory` tables are restored like any other, but they are lost when the server restarts, as always.
- Dropping a whole database does not delete its history, and a restore needs the database to exist.
- One insert statement is logged in one record and may not exceed 1 GiB.
