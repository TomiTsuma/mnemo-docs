---
title: "SHOW CREATE TABLE"
sidebar_label: "SHOW CREATE TABLE"
sidebar_position: 60
description: "Return the CREATE TABLE statement that describes a table's columns and engine."
doc_type: reference
---

`SHOW CREATE TABLE` returns a `CREATE TABLE` statement for a table: its name, its columns with their types and its engine.

## Syntax {#syntax}

```syntax
SHOW CREATE TABLE <table>
```

`<table>` is a table name, with or without a database prefix (`docs_show.events` and `events` both work, unlike in
[`DESCRIBE`](/docs/sql-reference/statements/describe-table)). The result has one row and one column, `statement`.

## Examples {#examples}

```sql
CREATE DATABASE docs_show;
USE docs_show;
CREATE TABLE events (id Int32, kind String, happened DateTime);
SHOW CREATE TABLE events;
```

```result
statement
----------------------------------------------------------------------------
CREATE TABLE events (id Int32, kind String, happened DateTime) ENGINE = File
(1 row)
```

The statement names the engine, even when you did not (the default engine is `File`):

```sql
CREATE TABLE sessions (id Int32, token String) ENGINE = Memory;
SHOW CREATE TABLE sessions;
```

```result
statement
--------------------------------------------------------------
CREATE TABLE sessions (id Int32, token String) ENGINE = Memory
(1 row)
```

The table name is repeated as you wrote it. A qualified name is echoed qualified:

```sql
SHOW CREATE TABLE docs_show.events;
```

```result
statement
--------------------------------------------------------------------------------------
CREATE TABLE docs_show.events (id Int32, kind String, happened DateTime) ENGINE = File
(1 row)
```

## Behaviour {#behaviour}

- The statement shows the **column list and the engine only**. The `STORAGE_UNIT`, `TIER_POLICY`, `SHARD_GROUP` and
  `REPLICA_GROUP` clauses a table was created with are not shown, so the output is not a full backup of the definition.
  (The copy that is stored in the table directory, `schema.sql`, does carry the `STORAGE_UNIT`; see
  [CREATE TABLE](/docs/sql-reference/statements/tables#create-table).)
- Column types are written in their canonical case (`Int32`, `String`).
- The statement does not describe views. `SHOW CREATE VIEW` and `SHOW CREATE DATABASE` are not statements: only `TABLE` is accepted after `SHOW CREATE`.

## Errors {#errors}

```sql error="Unknown table: missing"
SHOW CREATE TABLE missing;
```

The HTTP status is 404.

```sql error="expected TABLE after SHOW CREATE"
SHOW CREATE VIEW events;
```

## See also {#see-also}

- [DESCRIBE TABLE](/docs/sql-reference/statements/describe-table)
- [CREATE TABLE](/docs/sql-reference/statements/tables#create-table)
