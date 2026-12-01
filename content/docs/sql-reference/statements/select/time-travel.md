---
title: "Time travel: AS OF"
sidebar_label: "Time travel (AS OF)"
sidebar_position: 16
description: "Read an ENGINE = Part table as it was at an earlier version or time with AS OF VERSION and AS OF TIMESTAMP."
doc_type: reference
---

`AS OF` reads a table as it was after an earlier change. It works only on tables created with `ENGINE = Part`, which
keep a numbered list of versions. See [Table engines](/docs/sql-reference/table-engines).

## Syntax {#syntax}

```syntax
FROM <table> [[AS] <alias>] AS OF VERSION <n>
FROM <table> [[AS] <alias>] AS OF TIMESTAMP '<time>'
```

| Part | Meaning |
|---|---|
| `VERSION <n>` | A retained version number, as listed by `SHOW VERSIONS <table>`. A non-negative integer literal. |
| `TIMESTAMP '<time>'` | The newest retained version committed at or before this time. Written `'YYYY-MM-DD'` or `'YYYY-MM-DD HH:MM:SS'` (a `T` may replace the space), read as UTC. Fractions of a second are not accepted. |

The alias, if any, is written **before** `AS OF`.

## Examples {#examples}

Creating the table commits version 1, which is empty. In the sequence below each `INSERT`, `UPDATE` and `DELETE`
commits one more, up to version 5.

```sql
CREATE DATABASE docs_time_travel;
USE docs_time_travel;
CREATE TABLE ledger (id Int64, balance Float64) ENGINE = Part;
INSERT INTO ledger VALUES (1, 100.0), (2, 50.0);
INSERT INTO ledger VALUES (3, 75.0);
UPDATE ledger SET balance = 0 WHERE id = 1;
DELETE FROM ledger WHERE id = 2;
SELECT * FROM ledger ORDER BY id;
```

```result
id  balance
--  -------
1   0
3   75
(2 rows)
```

The table as it was after the second insert, version 3:

```sql
SELECT * FROM ledger AS OF VERSION 3 ORDER BY id;
```

```result
id  balance
--  -------
1   100
2   50
3   75
(3 rows)
```

With an alias, a filter and an order:

```sql
SELECT l.id, l.balance FROM ledger l AS OF VERSION 3 WHERE l.balance > 60 ORDER BY l.id;
```

```result
id  balance
--  -------
1   100
3   75
(2 rows)
```

A time after the last change gives the current version:

```sql
SELECT count(*) AS rows_then FROM ledger AS OF TIMESTAMP '2099-01-01 00:00:00';
```

```result
rows_then
---------
2
(1 row)
```

To compare history with current data, put the historical read in a derived table (or a `WITH` name):

```sql
SELECT cur.id, past.balance AS balance_then, cur.balance AS balance_now
FROM ledger cur
JOIN (SELECT id, balance FROM ledger AS OF VERSION 3) past ON past.id = cur.id
ORDER BY cur.id;
```

```result
id  balance_then  balance_now
--  ------------  -----------
1   100           0
3   75            75
(2 rows)
```

`SHOW VERSIONS ledger` lists each version with its commit time, row count and part count. The times differ on every
server, so its output is not shown here.

```sql
SHOW VERSIONS ledger;
```

The columns are those of the version that is read. A column added later does not exist in an older version:

```sql
ALTER TABLE ledger ADD COLUMN note String;
SELECT id, note FROM ledger ORDER BY id;
```

```result
id  note
--  ----
1
3
(2 rows)
```

```sql error="Unknown column: note"
SELECT note FROM ledger AS OF VERSION 3;
```

## Behaviour {#behaviour}

- **Access control.** The `SELECT` privilege and the row and column policies apply to a historical read as they do
  to a current one.
- **Retention.** Old versions are not kept forever. A background task, run every `MNEMO_PART_MAINTENANCE_SECONDS`
  (default 300, `0` disables it), removes versions older than 7 days. It always keeps the newest version, and the
  newest one that is older than 7 days. Reading a removed version is an error. Merging small parts also commits new
  versions, so version numbers can advance without a statement of yours.
- **Where it can be written.** `AS OF` follows the `FROM` table only. After a joined table it is a syntax error; use
  a derived table. It cannot be applied to a view, a stream or a table of another engine.
- **Alias named `of`.** After `AS`, the word `OF` always starts this clause, so `FROM t AS of` is not an alias.
- **Restoring.** `RESTORE TABLE <table> TO VERSION <n>` makes the content of an old version current again. See
  [Table engines](/docs/sql-reference/table-engines).

## Errors {#errors}

A version that does not exist, or was removed:

```sql error="version 9999 is not retained"
SELECT * FROM ledger AS OF VERSION 9999;
```

A time before the oldest retained version. The message shows both times in milliseconds since the Unix epoch:

```sql error="is older than the oldest retained version"
SELECT * FROM ledger AS OF TIMESTAMP '2000-01-01';
```

A table of another engine, or a view:

```sql error="AS OF can only be used with an ENGINE = Part table, and plain is not one"
CREATE TABLE plain (a Int64);
SELECT * FROM plain AS OF VERSION 1;
```

A malformed time, version or clause:

```sql error="is not a time; use 'YYYY-MM-DD' or 'YYYY-MM-DD HH:MM:SS' (UTC)"
SELECT * FROM ledger AS OF TIMESTAMP 'yesterday';
```

```sql error="expected a version number after AS OF VERSION"
SELECT * FROM ledger AS OF VERSION -1;
```

```sql error="expected VERSION or TIMESTAMP after AS OF"
SELECT * FROM ledger AS OF;
```

An alias after `AS OF`, or `AS OF` after a joined table:

```sql error="unexpected token 'l'"
SELECT * FROM ledger AS OF VERSION 3 l;
```

```sql error="expected ON after JOIN"
SELECT * FROM ledger a JOIN ledger AS OF VERSION 3 b ON a.id = b.id;
```

## See also {#see-also}

- [Table engines](/docs/sql-reference/table-engines)
- [FROM](/docs/sql-reference/statements/select/from)
