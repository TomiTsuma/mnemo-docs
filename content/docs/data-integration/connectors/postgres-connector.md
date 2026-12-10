---
title: "PostgreSQL connector"
sidebar_label: "PostgreSQL connector"
sidebar_position: 4
description: "The POSTGRES connector reads PostgreSQL tables and views, and exports Mnemosyne rows into them."
doc_type: reference
---

`TYPE POSTGRES` (or `TYPE POSTGRESQL`) connects to a PostgreSQL database with `libpq`, the official client library.
It can [test](/docs/data-integration/connectors/test-and-discover) the connection, list tables,
[read](/docs/data-integration/connectors/reading-from-a-connector) a table or view, and
[export](/docs/data-integration/connectors/export-to-a-connector) rows into an existing table.

## Syntax {#syntax}

```syntax
CREATE CONNECTOR [IF NOT EXISTS] <name> TYPE POSTGRES
    HOST '<host>' PORT <port> DATABASE '<database>' USER '<user>'
    [PASSWORD '<password>' | PASSWORD '<secret_name>']
    [SSLMODE '<mode>']
```

| Property | Required | Default | Meaning |
|---|---|---|---|
| `HOST` | required | | Server host name or address. |
| `PORT` | required | | Server port. |
| `DATABASE` | required | | Database name. |
| `USER` | required | | User name. May name a [stored secret](/docs/data-integration/connectors/secrets-and-connectors). |
| `PASSWORD` | optional | | Shown as `***` by `DESCRIBE CONNECTOR`. May name a stored secret. |
| `SSLMODE` | optional | `prefer` | `disable`, `allow`, `prefer`, `require`, `verify-ca` or `verify-full`. |

:::warning[The default does not verify the server]
`prefer` encrypts when the server offers it and does not check who the server is. Across a network you do not trust,
use `verify-full`.
:::

A connection attempt gives up after 10 seconds and a statement on the PostgreSQL side after 60 seconds. Each
operation opens its own connection.

## Resources {#resources}

A resource is a table or view name. A table outside `public` is written with its schema as a quoted string:
`warehouse.'sales.orders'`. The name is always sent as a quoted identifier, so it is **case-sensitive** and is never
read as SQL. A table whose own name contains a dot cannot be addressed.

## Operations {#operations}

| Operation | What happens |
|---|---|
| `TEST CONNECTOR` | Connects with the credentials and reports the server version. |
| `DISCOVER SCHEMA` | Lists tables and views outside `pg_catalog` and `information_schema`, as `name` for `public` and `schema.name` otherwise. |
| `SELECT ... FROM CONNECTOR` | Runs `SELECT * FROM` the table (with a `LIMIT` when the query allows it). |
| `EXPORT TABLE` | Loads the rows with `COPY` in one transaction. |

## Examples {#examples}

Creating the connector contacts nothing:

```sql
CREATE CONNECTOR warehouse TYPE POSTGRES HOST 'db.example.com' PORT 5432 DATABASE 'sales' USER 'reader' PASSWORD 'hunter2' SSLMODE 'require';
DESCRIBE CONNECTOR warehouse;
```

```result
field         value
------------  -------------------------------
name          warehouse
type          POSTGRES
status        ACTIVE
auth          ANONYMOUS
SSLMODE       require
PASSWORD      ***
USER          reader
DATABASE      sales
PORT          5432
HOST          db.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY,CDC
(11 rows)
```

The examples below need a PostgreSQL server. They were run against PostgreSQL 15 with this table, and are marked
`no-run` because the page verifier has no database to reach:

```text
CREATE TABLE customers (id bigint PRIMARY KEY, name text, active boolean, joined date);
INSERT INTO customers VALUES (1, 'Alice', true, '2024-02-29'), (2, 'Bob', false, NULL);
```

```sql no-run
CREATE CONNECTOR pg TYPE POSTGRES HOST 'host.docker.internal' PORT 15433 DATABASE 'mnemo_it' USER 'mnemo' PASSWORD 'mnemo_it_pw';
TEST CONNECTOR pg;
DISCOVER SCHEMA FROM CONNECTOR pg;
SELECT * FROM CONNECTOR pg.customers;
```

```text
name  ok    latency_ms  message
----  ----  ----------  -----------------------------
pg    true  69          connected to PostgreSQL 15.20
(1 row)

resource
---------
customers
(1 row)

id  name   active  joined
--  -----  ------  ----------
1   Alice  true    2024-02-29
2   Bob    false
(2 rows)
```

Exporting needs the table to exist in PostgreSQL, with columns named like the exported ones:

```sql no-run
CREATE DATABASE docs_pg;
USE docs_pg;
CREATE TABLE customers (id Int64, name String, active String, joined Date);
INSERT INTO customers VALUES (3, 'Chen', 'true', '2025-03-01');
EXPORT TABLE customers TO CONNECTOR pg;
SELECT * FROM CONNECTOR pg.customers WHERE id = '3';
EXPORT TABLE customers TO CONNECTOR pg;
```

```text
connector  resource   mode    rows
---------  ---------  ------  ----
pg         customers  APPEND  1
(1 row)

id  name  active  joined
--  ----  ------  ----------
3   Chen  true    2025-03-01
(1 row)

Error: Exception: POSTGRES connector: writing 'customers' failed: ERROR: duplicate key value violates unique constraint "customers_pkey" DETAIL: Key (id)=(3) already exists. CONTEXT: COPY customers, line 1
```

## Behaviour {#behaviour}

- **Every column read is a `String`.** Booleans read as `true` and `false`, dates and numbers as PostgreSQL prints
  them, and `NULL` as an empty string. Use `CAST` before comparing or computing, or load into a typed table with
  `INSERT ... SELECT`.
- **A read loads the whole result into memory.** For a large table, expose a view in PostgreSQL that returns what you
  need and read the view.
- **An export is all or nothing.** If PostgreSQL refuses any row (a duplicate key, a value that does not fit),
  nothing changes.
- **`MODE OVERWRITE`** runs `TRUNCATE` and then loads, in the same transaction. It locks the table and fails if foreign
  keys reference it.
- **The table is never created for you.** Column types are PostgreSQL's: it converts the text Mnemosyne sends.
- **No upsert on export.** `MODE MERGE` and `MODE UPSERT` are refused.

## Errors {#errors}

| Message starts with | Cause |
|---|---|
| `POSTGRES connector: cannot connect to <host>:<port>:` | Unreachable host, wrong password, unknown database or an SSL mode the server cannot satisfy. The rest of the message is from `libpq`. |
| `POSTGRES connector: reading '<resource>' failed:` | No such table, or no `SELECT` privilege. |
| `POSTGRES connector: writing '<resource>' failed:` | No such table or column, a constraint violation, or a value that does not convert. |

```sql error="POSTGRES connector: cannot connect to 127.0.0.1:1"
CREATE CONNECTOR offline_pg TYPE POSTGRES HOST '127.0.0.1' PORT 1 DATABASE 'd' USER 'u';
SELECT * FROM CONNECTOR offline_pg.customers;
```

A failed `TEST` is a row, not an error, with `ok` = `false` and the same message.

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [EXPORT TABLE ... TO CONNECTOR](/docs/data-integration/connectors/export-to-a-connector)
- [S3 connector](/docs/data-integration/connectors/s3-connector)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
