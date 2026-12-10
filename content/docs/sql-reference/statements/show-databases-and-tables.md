---
title: "SHOW DATABASES and SHOW TABLES"
sidebar_label: "SHOW DATABASES, SHOW TABLES"
sidebar_position: 40
description: "List the databases of the server and the tables of the current database."
doc_type: reference
---

`SHOW DATABASES` lists every database on the server. `SHOW TABLES` lists the tables of the current database.

## Syntax {#syntax}

```syntax
SHOW DATABASES
SHOW TABLES [{FROM | IN} <database>]
```

There is no `LIKE` or `WHERE`:

| Statement | Result column | One row per |
|---|---|---|
| `SHOW DATABASES` | `databases` | database |
| `SHOW TABLES` | `name` | table of the current database |

## Examples {#examples}

On a fresh server the list of databases is empty, and `SHOW TABLES` returns no rows because no database is current:

```sql
SHOW DATABASES;
```

```result
databases
---------
(0 rows)
```

```sql
SHOW TABLES;
```

```result


(0 rows)
```

Create a database with two tables:

```sql
CREATE DATABASE docs_catalog;
USE docs_catalog;
CREATE TABLE customers (id Int32, name String);
CREATE TABLE invoices (id Int32, customer_id Int32, total Float64);
SHOW TABLES;
```

```result
name
---------
invoices
customers
(2 rows)
```

`SHOW DATABASES` now lists the new database:

```sql
SHOW DATABASES;
```

```result
databases
------------
docs_catalog
(1 row)
```

Another database has its own, separate list of tables:

```sql
CREATE DATABASE docs_archive;
USE docs_archive;
SHOW TABLES;
```

```result
name
----
(0 rows)
```

## Behaviour {#behaviour}

- **The order of the rows is not defined.** Both statements return names in the order the server happens to hold them,
  which is not alphabetical (above it happens to be the reverse of creation order) and can change after a restart. Sort in the client when order matters.
- **`SHOW TABLES` lists tables only.** Views and materialized views are not in the list, and neither are metrics,
  models or other objects. Each kind has its own `SHOW` statement (for example `SHOW METRICS`).
- **`SHOW TABLES` depends on the current database**, which is kept per credential (see
  [USE](/docs/sql-reference/statements/use)). A credential that has not run `USE` gets an empty answer with no
  columns at all. A credential whose current database was dropped gets zero rows.
- **The list reflects privileges.** `SHOW TABLES` returns only the tables the calling user may read. `admin`
  sees all of them. A user with no grants sees an empty list for a database that is not empty.
- **Memory tables are listed** while the server runs, and disappear after a restart (see
  [Atomicity and durability](/docs/sql-reference/statements/data-changes#atomicity)).
- **A table detached with `DETACH TABLE` is not listed** until the server restarts or a table of the same name is created.

## Errors {#errors}

Neither statement fails on a missing database. Extra clauses are syntax errors:

```sql error="unexpected token 'LIKE'"
SHOW TABLES LIKE 'cust%';
```

`SHOW TABLES FROM <database>` (or `IN`) lists another database's tables without switching to it:

```sql
CREATE DATABASE docs_other;
CREATE TABLE docs_other.events (id Int64);
SHOW TABLES FROM docs_other;
```

```result
name
------
events
(1 row)
```

```sql error="Unknown database"
SHOW TABLES FROM no_such_database;
```

To see the columns of a table use [`DESCRIBE`](/docs/sql-reference/statements/describe-table).

## See also {#see-also}

- [CREATE DATABASE](/docs/sql-reference/statements/create-database)
- [USE](/docs/sql-reference/statements/use)
- [DESCRIBE](/docs/sql-reference/statements/describe-table)
- [SHOW CREATE TABLE](/docs/sql-reference/statements/show-create-table)
