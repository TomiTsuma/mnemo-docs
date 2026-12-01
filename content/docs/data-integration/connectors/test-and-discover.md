---
title: "TEST CONNECTOR and DISCOVER SCHEMA"
sidebar_label: "TEST and DISCOVER"
sidebar_position: 7
description: "Check that a connector works with TEST CONNECTOR, and list the resources a connector offers with DISCOVER SCHEMA FROM CONNECTOR."
doc_type: reference
---

[`CREATE CONNECTOR`](/docs/data-integration/connectors/create-connector) never contacts the external system.
`TEST CONNECTOR` does, and records the outcome. `DISCOVER SCHEMA FROM CONNECTOR` lists the resource names a connector
offers, which are the names you can use after the dot in `FROM CONNECTOR <name>.<resource>`.

## TEST CONNECTOR {#test}

```syntax
TEST CONNECTOR <name>
```

`TEST` returns one row:

| Column | Meaning |
|---|---|
| `name` | The connector's name. |
| `ok` | The text `true` or `false`. |
| `latency_ms` | How long the check took, in milliseconds. It varies from run to run. |
| `message` | `Connection successful`, or the reason for the failure. |

What is checked depends on the type:

| Type | What `TEST` does | Messages |
|---|---|---|
| `REST` | A `GET` of `BASE_URL` itself. Any 2xx status is success; the body is ignored. | `Connection successful`; `REST connector: HTTP <status>`; `REST connector: HTTP request failed` (no answer within 5 seconds, connection refused, unknown host); `REST connector: invalid URL` (no `://` in `BASE_URL`) |
| `POSTGRES` | Re-runs the property validation only. No connection is made. | `POSTGRES connector configuration valid (catalog only)` |
| `S3` | Re-runs the property validation only. No connection is made. | `S3 connector configuration valid (catalog only)` |

A test that fails is **not** an exception: the statement succeeds and returns `ok` = `false` with the reason in
`message`. The exceptions are an unknown connector, and the unusual cases listed under [Errors](#errors).

`TEST` is the only statement that changes a connector's [status](/docs/data-integration/connectors/show-connectors#status):
a successful test sets it to `ACTIVE`, a failed one sets it to `DEGRADED`, and it stays there until the next successful
test. The outcome is kept as the connector's last test result, visible in `SHOW CONNECTOR STATUS`. Every test also
counts in the connector's [metrics](/docs/data-integration/connectors/show-connectors#metrics) (a failed test counts as a
failure).

### Examples {#test-examples}

A `BASE_URL` that is not a URL fails without any network traffic, so the result is repeatable (the latency is 0):

```sql
CREATE CONNECTOR malformed TYPE REST BASE_URL 'crm.example.com';
TEST CONNECTOR malformed;
```

```result
name       ok     latency_ms  message
---------  -----  ----------  ---------------------------
malformed  false  0           REST connector: invalid URL
(1 row)
```

The status is now `DEGRADED`, and the failure is recorded:

```sql
SHOW CONNECTOR STATUS malformed;
```

```result
name       status    last_test_ok  last_test_latency_ms  last_test_message
---------  --------  ------------  --------------------  ---------------------------
malformed  DEGRADED  false         0                     REST connector: invalid URL
(1 row)
```

PostgreSQL and S3 connectors pass as long as their properties are complete:

```sql
CREATE CONNECTOR warehouse TYPE POSTGRES HOST 'db.example.com' PORT 5432 DATABASE 'sales' USER 'reader';
TEST CONNECTOR warehouse;
```

```result
name       ok    latency_ms  message
---------  ----  ----------  -----------------------------------------------------
warehouse  true  0           POSTGRES connector configuration valid (catalog only)
(1 row)
```

Against a live service the result carries a real latency. This run used the [local mock server](/docs/data-integration/connectors/rest-connector#mock-server).
The statements are `no-run` because a fresh verification server cannot reach a service on your machine:

```sql no-run
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://host.docker.internal:8000';
TEST CONNECTOR crm;
```

```text
name  ok    latency_ms  message
----  ----  ----------  ---------------------
crm   true  45          Connection successful
(1 row)
```

A service that answers with an error status, and one that does not answer at all (the base URL below returns `404`
on the mock server, and port 9 has no listener):

```sql no-run
CREATE CONNECTOR missing_base TYPE REST BASE_URL 'http://host.docker.internal:8000/missing';
TEST CONNECTOR missing_base;
CREATE CONNECTOR offline TYPE REST BASE_URL 'http://host.docker.internal:9';
TEST CONNECTOR offline;
```

```text
name          ok     latency_ms  message
------------  -----  ----------  ------------------------
missing_base  false  23          REST connector: HTTP 404
(1 row)

name     ok     latency_ms  message
-------  -----  ----------  -----------------------------------
offline  false  28          REST connector: HTTP request failed
(1 row)
```

Fixing the definition does not change the status by itself. Only the next `TEST` does:

```sql no-run
ALTER CONNECTOR missing_base SET BASE_URL 'http://host.docker.internal:8000';
SHOW CONNECTOR STATUS missing_base;
TEST CONNECTOR missing_base;
SHOW CONNECTOR STATUS missing_base;
```

```text
name          status    last_test_ok  last_test_latency_ms  last_test_message
------------  --------  ------------  --------------------  ------------------------
missing_base  DEGRADED  false         23                    REST connector: HTTP 404
(1 row)

name          ok    latency_ms  message
------------  ----  ----------  ---------------------
missing_base  true  37          Connection successful
(1 row)

name          status  last_test_ok  last_test_latency_ms  last_test_message
------------  ------  ------------  --------------------  ---------------------
missing_base  ACTIVE  true          37                    Connection successful
(1 row)
```

## DISCOVER SCHEMA FROM CONNECTOR {#discover}

```syntax
DISCOVER SCHEMA FROM CONNECTOR <name>
```

The statement returns one column, `resource`, with one row per resource name. It lists resource **names**, not their
columns: to see a resource's columns, read it with [`SELECT`](/docs/data-integration/connectors/reading-from-a-connector).
The full statement is `DISCOVER SCHEMA FROM CONNECTOR`; `DISCOVER CONNECTOR <name>` is a syntax error.

For a REST connector the names come from, in this order:

1. the `SCHEMA` property, a comma-separated list;
2. otherwise the `RESOURCES` property, in the same format;
3. otherwise a `GET` of `BASE_URL`: if the response body starts with `{` (a JSON object), the names are its top-level
   keys. Any other body, or a failed request, ends in an error.

Whitespace is removed from the lists, and the order of the list is kept. The names are not checked against the
service: the list is only what you declared. For PostgreSQL and S3 connectors the statement is not implemented.
Each call counts as a discovery in the connector's metrics.

### Examples {#discover-examples}

A declared list needs no network access:

```sql
CREATE CONNECTOR catalog_api TYPE REST BASE_URL 'http://crm.example.com/api' SCHEMA 'customers, orders';
DISCOVER SCHEMA FROM CONNECTOR catalog_api;
```

```result
resource
---------
customers
orders
(2 rows)
```

`RESOURCES` works the same way, and `SCHEMA` wins when both are present:

```sql
CREATE CONNECTOR shop TYPE REST BASE_URL 'http://shop.example.com' RESOURCES 'products,stock' SCHEMA 'catalog';
DISCOVER SCHEMA FROM CONNECTOR shop;
```

```result
resource
--------
catalog
(1 row)
```

With neither property, the connector asks the service. The mock server answers `{"status": "ok"}` at its root, so
the discovered "resource" is the key `status`:

```sql no-run
CREATE CONNECTOR probe TYPE REST BASE_URL 'http://host.docker.internal:8000';
DISCOVER SCHEMA FROM CONNECTOR probe;
```

```text
resource
--------
status
(1 row)
```

## Errors {#errors}

No list declared and the service does not answer with a JSON object (or does not answer at all). The request failure
is hidden behind this message:

```sql error="REST connector: unable to discover schema; set SCHEMA or RESOURCES property"
CREATE CONNECTOR silent TYPE REST BASE_URL 'http://127.0.0.1:1';
DISCOVER SCHEMA FROM CONNECTOR silent;
```

```sql error="POSTGRES schema discovery is not implemented in Phase 1"
DISCOVER SCHEMA FROM CONNECTOR warehouse;
```

```sql error="Unknown connector: nosuch"
TEST CONNECTOR nosuch;
```

```sql error="Unknown connector: nosuch"
DISCOVER SCHEMA FROM CONNECTOR nosuch;
```

```sql error="Parser: expected SCHEMA after DISCOVER"
DISCOVER CONNECTOR catalog_api;
```

A `PORT` in `BASE_URL` that is not a number escapes the normal failure handling: `TEST` raises an exception with the
low-level message `Error: stoi` instead of returning `ok` = `false`:

```sql error="stoi"
CREATE CONNECTOR badport TYPE REST BASE_URL 'http://crm.example.com:abc';
TEST CONNECTOR badport;
```

## See also {#see-also}

- [SHOW and DESCRIBE connectors](/docs/data-integration/connectors/show-connectors)
- [REST connector](/docs/data-integration/connectors/rest-connector)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
