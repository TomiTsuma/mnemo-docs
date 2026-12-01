---
title: "CREATE DATABASE"
sidebar_label: "CREATE DATABASE"
sidebar_position: 10
description: "Create a database, the namespace that holds tables and views."
doc_type: reference
---

`CREATE DATABASE` creates an empty database. Every table and view lives in a database, and a fresh server has none, so
this is the first statement you run.

## Syntax {#syntax}

```syntax
CREATE DATABASE [IF NOT EXISTS] <name>
```

| Part | Required | Meaning |
|---|---|---|
| `IF NOT EXISTS` | optional | Do nothing, and succeed, when a database with this name already exists. Without it the statement fails. |
| `<name>` | required | The database name. A bare identifier: letters, digits and underscores. Names are case-sensitive (`Sales` and `sales` are two databases). Quoted identifiers (backticks or double quotes) are not accepted here. |

The statement has no other clauses: there is no `ENGINE`, `COMMENT` or option list.

## Examples {#examples}

Create a database and make it the current one. `CREATE DATABASE` does not switch to the new database; `USE` does that
(see [USE](/docs/sql-reference/statements/use)).

```sql
CREATE DATABASE docs_shop;
USE docs_shop;
CREATE TABLE orders (id Int32, total Float64);
SHOW TABLES;
```

```result
name
------
orders
(1 row)
```

`IF NOT EXISTS` makes a repeat harmless. The statement succeeds and changes nothing:

```sql
CREATE DATABASE docs_crm;
CREATE DATABASE IF NOT EXISTS docs_crm;
```

Names are case-sensitive, so these are two different databases:

```sql
CREATE DATABASE docs_hr;
CREATE DATABASE Docs_HR;
SHOW DATABASES;
```

```result
databases
---------
docs_hr
docs_crm
Docs_HR
docs_shop
(4 rows)
```

## Behaviour {#behaviour}

- **It is durable.** The statement is appended to the server's DDL journal before it returns, and the journal is
  replayed when the server starts, so the database exists after a restart. See
  [Atomicity and durability](/docs/sql-reference/statements/data-changes#atomicity).
- **It does not change the current database.** Run `USE <name>` afterwards.
- **A fresh server has no database.** Before the first `CREATE DATABASE` there is nothing to `USE`, and
  `CREATE TABLE` fails with `Unknown database: default`.
- **It writes nothing under the data directory until a table is created in it.** The database directory appears
  with the first disk-backed table.
- **Names are global to the server**, not per user. Any user who may run `CREATE DATABASE` creates a database that every
  user can see in `SHOW DATABASES` (what each user may read inside it is governed by privileges).

## Errors {#errors}

```sql error="Database already exists: docs_errs"
CREATE DATABASE docs_errs;
CREATE DATABASE docs_errs;
```

The HTTP status of this error is 500. A name that is not an identifier is a syntax error (status 400):

```sql error="Parser: unexpected token '-'"
CREATE DATABASE docs-shop;
```

## See also {#see-also}

- [DROP DATABASE](/docs/sql-reference/statements/drop-database)
- [USE](/docs/sql-reference/statements/use)
- [SHOW DATABASES and SHOW TABLES](/docs/sql-reference/statements/show-databases-and-tables)
- [CREATE TABLE](/docs/sql-reference/statements/tables#create-table)
