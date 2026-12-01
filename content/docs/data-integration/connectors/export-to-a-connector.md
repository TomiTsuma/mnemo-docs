---
title: "EXPORT TABLE ... TO CONNECTOR"
sidebar_label: "EXPORT TO CONNECTOR"
sidebar_position: 10
description: "Send the rows of a table, view or materialized view to an external system through a connector, appending to or replacing a resource."
doc_type: reference
---

`EXPORT TABLE` reads every row of a table, view or materialized view and writes them to a resource of an external
system through a connector. The statement returns one row that says what was written and where.

Only the [REST connector](/docs/data-integration/connectors/rest-connector) can be written to in this release.
[PostgreSQL](/docs/data-integration/connectors/postgres-connector) and [S3](/docs/data-integration/connectors/s3-connector)
connectors fail with a "not implemented" error.

## Syntax {#syntax}

```syntax
EXPORT TABLE [<database>.]<source> TO CONNECTOR <connector>[.<resource>] [MODE <mode>]
```

| Part | Required | Default | Meaning |
|---|---|---|---|
| `<source>` | required | | A table, a view or a materialized view, optionally qualified with its database. Every column and row is exported. |
| `<connector>` | required | | An existing connector. |
| `.<resource>` | optional | the source's name, without the database | The resource to write, a single identifier after a dot. For a REST connector it is appended to `BASE_URL`. |
| `MODE <mode>` | optional | `APPEND` | `APPEND` adds the rows to the resource; `OVERWRITE` replaces its contents. The word is case-insensitive and may be quoted. `MERGE` and `UPSERT` are recognised and refused. |

The keyword is `TABLE` for all three kinds of source: `EXPORT TABLE my_view TO CONNECTOR ...` exports a view.
To export only some rows or columns, create a view over the table and export the view.

### Result {#result}

| Column | Type | Meaning |
|---|---|---|
| `connector` | String | The connector's name. |
| `resource` | String | The resource that was written. |
| `mode` | String | `APPEND` or `OVERWRITE`. |
| `rows` | Int64 | The number of rows sent. |

## What is sent {#what-is-sent}

For a REST connector the whole source is encoded as one JSON array, with one object per row and the keys in the
table's column order, and sent in **one** HTTP request:

| Mode | Request | Remote effect expected |
|---|---|---|
| `APPEND` | `POST <BASE_URL>/<resource>` | the rows are added to the resource |
| `OVERWRITE` | `PUT <BASE_URL>/<resource>` | the resource is replaced by the rows |

The request has `Content-Type: application/json`. If the connector uses `AUTH API_KEY` the `X-API-Key` header is
sent, and with `AUTH OAUTH2` or `AUTH JWT` an `Authorization: Bearer` header; see the
[REST connector](/docs/data-integration/connectors/rest-connector#properties). Mnemosyne only checks the response
status: any 2xx is success, the body is ignored. What the service does with a `POST` or `PUT` is the service's
business, which is why the modes are described as expectations.

Values are encoded as follows:

| Column type | JSON |
|---|---|
| `Int8` to `Int64`, `UInt8` to `UInt64` | a number (`UInt64` values are kept in full: `18446744073709551615` is sent as is) |
| `Float32`, `Float64` | a number; `NaN` and infinities become `null` |
| `String` | a string, with `"`, `\`, newline, carriage return, tab and control characters escaped; non-ASCII text is sent as UTF-8 |
| `Date` | a number: the days since 1970-01-01 |
| `DateTime` | a number: the seconds since 1970-01-01 00:00:00 UTC |
| a null value | `null` |

Encoding happens before the connection is opened, so a value that cannot be encoded fails the statement with no
request sent.

## Examples {#examples}

A small database to export from: a table, a view over it, a materialized view and an empty table.

```sql
CREATE DATABASE docs_export;
USE docs_export;
CREATE TABLE customers (id Int64, name String, age Int64);
INSERT INTO customers VALUES (1, 'Alice', 25), (2, 'Bob', 30), (3, 'Charlie', 35);
CREATE VIEW senior_customers AS SELECT id, name FROM customers WHERE age >= 30;
CREATE MATERIALIZED VIEW customer_stats AS SELECT COUNT(*) AS n FROM customers;
CREATE TABLE nothing (id Int64, name String);
```

An empty table is the one export that needs no service, because `APPEND` of zero rows sends no request at all. The
connector below points at a port where nothing listens, and the statement still succeeds:

```sql
CREATE CONNECTOR sink TYPE REST BASE_URL 'http://127.0.0.1:1';
EXPORT TABLE nothing TO CONNECTOR sink;
```

```result
connector  resource  mode    rows
---------  --------  ------  ----
sink       nothing   APPEND  0
(1 row)
```

### Against a live service {#live}

The next examples run against the [mock REST server](/docs/data-integration/connectors/rest-connector#mock-server). They are
`no-run` because the page verifier has no service on the host; each statement was run against a live server and the
output is what it returned. Create the connector:

```sql no-run
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://host.docker.internal:8000';
```

The default mode is `APPEND`, and the resource is named after the table. Exporting twice appends twice:

```sql no-run
EXPORT TABLE customers TO CONNECTOR crm;
EXPORT TABLE customers TO CONNECTOR crm;
SELECT COUNT(*) AS n FROM CONNECTOR crm.customers;
```

```text
connector  resource   mode    rows
---------  ---------  ------  ----
crm        customers  APPEND  3
(1 row)

connector  resource   mode    rows
---------  ---------  ------  ----
crm        customers  APPEND  3
(1 row)

n
-
9
(1 row)
```

`MODE OVERWRITE` replaces what is there, so the count is back to three:

```sql no-run
EXPORT TABLE customers TO CONNECTOR crm MODE OVERWRITE;
SELECT COUNT(*) AS n FROM CONNECTOR crm.customers;
```

```text
connector  resource   mode       rows
---------  ---------  ---------  ----
crm        customers  OVERWRITE  3
(1 row)

n
-
3
(1 row)
```

`.resource` picks another resource. A view exports only its own columns, and a materialized view exports what it
currently holds. A database-qualified table is named after the table alone unless you give a resource:

```sql no-run
EXPORT TABLE customers TO CONNECTOR crm.customer_archive;
EXPORT TABLE senior_customers TO CONNECTOR crm.seniors MODE OVERWRITE;
EXPORT TABLE customer_stats TO CONNECTOR crm.stats MODE OVERWRITE;
EXPORT TABLE docs_export.customers TO CONNECTOR crm.copy;
EXPORT TABLE docs_export.customers TO CONNECTOR crm MODE 'overwrite';
```

```text
connector  resource          mode    rows
---------  ----------------  ------  ----
crm        customer_archive  APPEND  3
(1 row)

connector  resource  mode       rows
---------  --------  ---------  ----
crm        seniors   OVERWRITE  2
(1 row)

connector  resource  mode       rows
---------  --------  ---------  ----
crm        stats     OVERWRITE  1
(1 row)

connector  resource  mode    rows
---------  --------  ------  ----
crm        copy      APPEND  3
(1 row)

connector  resource   mode       rows
---------  ---------  ---------  ----
crm        customers  OVERWRITE  3
(1 row)
```

Dates and times are sent as numbers, as listed above. An export with a `Date` and a `DateTime` column:

```sql no-run
CREATE TABLE invoices (id Int64, amount Float64, paid UInt8, due Date, created DateTime, note String);
INSERT INTO invoices VALUES (7, 19.5, 1, '2026-01-02', '2026-01-02 03:04:05', 'say "hi"');
EXPORT TABLE invoices TO CONNECTOR crm;
```

```text
connector  resource  mode    rows
---------  --------  ------  ----
crm        invoices  APPEND  1
(1 row)
```

A service that answers with an error status makes the statement fail, and Mnemosyne reports the status. The mock
answers `503` for the resource `rejects`:

```sql no-run
EXPORT TABLE customers TO CONNECTOR crm.rejects;
```

```text
Error: Exception: REST connector: HTTP 503 while exporting to rejects
```

These are the requests the mock server printed (method, path, content type and body), in order:

```text
POST /customers application/json [{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30},{"id":3,"name":"Charlie","age":35}]
POST /customers application/json [{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30},{"id":3,"name":"Charlie","age":35}]
PUT /customers application/json [{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30},{"id":3,"name":"Charlie","age":35}]
POST /customer_archive application/json [{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30},{"id":3,"name":"Charlie","age":35}]
PUT /seniors application/json [{"id":2,"name":"Bob"},{"id":3,"name":"Charlie"}]
PUT /stats application/json [{"n":3}]
POST /copy application/json [{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30},{"id":3,"name":"Charlie","age":35}]
PUT /customers application/json [{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30},{"id":3,"name":"Charlie","age":35}]
POST /invoices application/json [{"id":7,"amount":19.5,"paid":1,"due":20455,"created":1767323045,"note":"say \"hi\""}]
POST /rejects application/json [{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30},{"id":3,"name":"Charlie","age":35}]
```

## Behaviour {#behaviour}

- **One request, all or nothing from this side.** Every row is in a single request. Mnemosyne never sends a
  partial export, and a failure before or during the request reports an error and no row count. If the service
  accepts part of a request and then fails, undoing that is the service's responsibility: Mnemosyne has no way to
  know.
- **Empty source.** `APPEND` of zero rows sends nothing and returns `rows` = 0 even if the connector is
  unreachable. `OVERWRITE` of zero rows still sends `PUT` with the body `[]`, so the remote resource is emptied.
- **Views and materialized views.** They are read through an ordinary `SELECT *`. A materialized view exports its
  stored contents; run `REFRESH MATERIALIZED VIEW` first if you want the latest.
- **Order of checks.** The mode word is checked first, then that the connector exists and has the `WRITE`
  capability (every type has it), then the source is read, and only then is the driver called. An unknown source
  table is therefore reported before a "not implemented" connector type is.
- **Round trip.** What you export can be read back with
  [`SELECT ... FROM CONNECTOR`](/docs/data-integration/connectors/reading-from-a-connector) if the service serves it:
  the values come back as text. Mnemosyne sends non-ASCII text as UTF-8, but if the service answers with `\u`
  escapes (many JSON libraries do by default, including the mock server above), the escape is not decoded: the
  letter `ü` comes back as the five characters `u00fc`.
- **Metrics.** Each export that reaches the connector adds one to `writes` and its row count to `rows_written`; a
  failure adds one to `failures`. See [`SHOW CONNECTOR METRICS`](/docs/data-integration/connectors/show-connectors#metrics).

## Errors {#errors}

The mode is validated before anything else:

```sql error="EXPORT MODE MERGE is not supported yet; use APPEND or OVERWRITE"
EXPORT TABLE customers TO CONNECTOR sink MODE MERGE;
```

```sql error="EXPORT MODE UPSERT is not supported yet; use APPEND or OVERWRITE"
EXPORT TABLE customers TO CONNECTOR sink MODE UPSERT;
```

```sql error="Unknown EXPORT MODE 'BOGUS'; expected APPEND or OVERWRITE"
EXPORT TABLE customers TO CONNECTOR sink MODE bogus;
```

An unknown connector or source:

```sql error="Unknown connector: nosuch"
EXPORT TABLE customers TO CONNECTOR nosuch;
```

```sql error="Unknown table: nosuch"
EXPORT TABLE nosuch TO CONNECTOR sink;
```

A service that cannot be reached (nothing listens on port 1, so the connection is refused), including `OVERWRITE` of an
empty table, which does send a request:

```sql error="REST connector: HTTP request failed while exporting to customers"
EXPORT TABLE customers TO CONNECTOR sink;
```

```sql error="REST connector: HTTP request failed while exporting to nothing"
EXPORT TABLE nothing TO CONNECTOR sink MODE OVERWRITE;
```

A `BASE_URL` that is not a URL:

```sql error="REST connector: invalid URL"
CREATE CONNECTOR malformed TYPE REST BASE_URL 'crm.example.com';
EXPORT TABLE customers TO CONNECTOR malformed;
```

Connector types that cannot be written to:

```sql error="EXPORT TO POSTGRES connector is not implemented in Phase 1"
CREATE CONNECTOR warehouse TYPE POSTGRES HOST 'db.example.com' PORT 5432 DATABASE 'sales' USER 'reader';
EXPORT TABLE customers TO CONNECTOR warehouse;
```

```sql error="EXPORT TO S3 connector is not implemented in Phase 1"
CREATE CONNECTOR lake TYPE S3 BUCKET 'raw-events' ENDPOINT 'http://minio.example.com:9000';
EXPORT TABLE customers TO CONNECTOR lake;
```

Syntax errors name what is missing:

```sql error="Parser: expected TABLE after EXPORT"
EXPORT customers TO CONNECTOR sink;
```

```sql error="Parser: expected TO after the table name in EXPORT"
EXPORT TABLE customers CONNECTOR sink;
```

```sql error="Parser: expected CONNECTOR after TO"
EXPORT TABLE customers TO sink;
```

```sql error="Parser: expected APPEND, OVERWRITE, MERGE or UPSERT after MODE"
EXPORT TABLE customers TO CONNECTOR sink MODE;
```

```sql error="Parser: unexpected token 'extra' in EXPORT"
EXPORT TABLE customers TO CONNECTOR sink MODE APPEND extra;
```

## See also {#see-also}

- [REST connector](/docs/data-integration/connectors/rest-connector): the request format and the mock server
- [Reading from a connector](/docs/data-integration/connectors/reading-from-a-connector)
- [SHOW and DESCRIBE connectors](/docs/data-integration/connectors/show-connectors)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
