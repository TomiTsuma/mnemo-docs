---
title: "PostgreSQL connector"
sidebar_label: "PostgreSQL connector"
sidebar_position: 4
description: "The POSTGRES connector type: the properties it takes, what is validated, and what is not implemented yet."
doc_type: reference
---

`TYPE POSTGRES` (or `TYPE POSTGRESQL`) defines a PostgreSQL database as a connector. In this release the type is a
**catalog entry only**: Mnemosyne stores and validates the definition, and shows it in `SHOW CONNECTORS` and
`DESCRIBE CONNECTOR`, but it never opens a connection to PostgreSQL. Reading from it, exporting to it and discovering
its schema all fail with a "not implemented" error. Use the [REST connector](/docs/data-integration/connectors/rest-connector)
for anything that has to move data today.

## Syntax {#syntax}

```syntax
CREATE CONNECTOR [IF NOT EXISTS] <name> TYPE POSTGRES
    HOST '<host>' PORT <port> DATABASE '<database>' USER '<user>'
    [PASSWORD '<password>' | PASSWORD 'SECRET <secret_name>']
    [SCHEMA '<schema>']
    [AUTH <auth_method>]
```

| Property | Required | Default | Meaning |
|---|---|---|---|
| `HOST` | required | | Server host name or address. Stored, never contacted. |
| `PORT` | required | | Server port. Any non-empty text is accepted; it is not checked to be a number. |
| `DATABASE` | required | | Database name. |
| `USER` | required | | User name. |
| `PASSWORD` | optional | | Shown as `***` by `DESCRIBE CONNECTOR`. May refer to a [stored secret](/docs/data-integration/connectors/secrets-and-connectors). |
| `SCHEMA` | optional | | A PostgreSQL schema name. Stored only. |
| `AUTH` | optional | `ANONYMOUS` | Recorded only; see [authentication methods](/docs/data-integration/connectors/create-connector#auth-methods). |

The four required properties are checked in the order `HOST`, `PORT`, `DATABASE`, `USER`; the first one missing
or empty is reported.

## Capabilities {#capabilities}

A PostgreSQL connector advertises `READ`, `WRITE`, `SCHEMA_DISCOVERY` and `CDC` (change data capture). The list is a
property of the type, not a statement of what works: none of the four is implemented.

## Examples {#examples}

```sql
CREATE CONNECTOR warehouse TYPE POSTGRES HOST 'db.example.com' PORT 5432 DATABASE 'sales' USER 'reader' PASSWORD 'hunter2';
SHOW CONNECTOR CAPABILITIES warehouse;
```

```result
name       capability
---------  ----------------
warehouse  READ
warehouse  WRITE
warehouse  SCHEMA_DISCOVERY
warehouse  CDC
(4 rows)
```

`TEST CONNECTOR` for this type only re-runs the property validation. It reports success for a host that does not
exist, and says so in the message:

```sql
TEST CONNECTOR warehouse;
```

```result
name       ok    latency_ms  message
---------  ----  ----------  -----------------------------------------------------
warehouse  true  0           POSTGRES connector configuration valid (catalog only)
(1 row)
```

## Errors {#errors}

Every operation except `TEST` fails. `EXPORT` first reads the table, so the table must exist for the connector error
to be the one you see.

```sql error="POSTGRES schema discovery is not implemented in Phase 1"
DISCOVER SCHEMA FROM CONNECTOR warehouse;
```

```sql error="SELECT FROM POSTGRES connector is not implemented in Phase 1"
SELECT * FROM CONNECTOR warehouse.customers;
```

```sql error="EXPORT TO POSTGRES connector is not implemented in Phase 1"
CREATE DATABASE docs_pg;
USE docs_pg;
CREATE TABLE customers (id Int64, name String);
EXPORT TABLE customers TO CONNECTOR warehouse;
```

The same error is raised when the connector is the source of an `INSERT ... SELECT`:

```sql error="SELECT FROM POSTGRES connector is not implemented in Phase 1"
INSERT INTO customers SELECT id, name FROM CONNECTOR warehouse.customers;
```

## What was verified {#verified}

Everything above ran against a live server. What could not be verified is any real PostgreSQL behaviour (a
connection, authentication, reading rows), because the product contains no code that attempts one.

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [S3 connector](/docs/data-integration/connectors/s3-connector)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
