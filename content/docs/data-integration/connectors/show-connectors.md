---
title: "SHOW and DESCRIBE connectors"
sidebar_label: "SHOW and DESCRIBE"
sidebar_position: 8
description: "List connectors, their capabilities, status and usage metrics with SHOW CONNECTORS, SHOW CONNECTOR CAPABILITIES, STATUS and METRICS, and inspect one with DESCRIBE CONNECTOR."
doc_type: reference
---

Five statements inspect connectors. They read the connector catalog and the connector's in-memory runtime state;
none of them contacts an external system.

## Syntax {#syntax}

```syntax
SHOW CONNECTORS
SHOW CONNECTOR CAPABILITIES [<name>]
SHOW CONNECTOR STATUS [<name>]
SHOW CONNECTOR METRICS [<name>]
DESCRIBE CONNECTOR <name>
```

`SHOW CONNECTOR` (singular, with nothing after it) is another spelling of `SHOW CONNECTORS`. With a `<name>`, the
three `SHOW CONNECTOR <topic>` statements return only that connector, and an unknown name returns zero rows rather than
an error. Without a name they return every connector, sorted by name in byte order (so `A2` sorts before `a1`).

The examples on this page share these three connectors:

```sql
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://crm.example.com/api' SCHEMA 'customers,orders';
CREATE CONNECTOR warehouse TYPE POSTGRES HOST 'db.example.com' PORT 5432 DATABASE 'sales' USER 'reader' PASSWORD 'hunter2';
CREATE CONNECTOR lake TYPE S3 BUCKET 'raw-events' ENDPOINT 'http://minio.example.com:9000';
```

## SHOW CONNECTORS {#show-connectors}

One row per connector: `name`, `type` (`REST`, `POSTGRES` or `S3`) and `status`.

```sql
SHOW CONNECTORS;
```

```result
name       type      status
---------  --------  ------
crm        REST      ACTIVE
lake       S3        ACTIVE
warehouse  POSTGRES  ACTIVE
(3 rows)
```

### Status values {#status}

| Status | Meaning |
|---|---|
| `ACTIVE` | The connector was just created or its last [test](/docs/data-integration/connectors/test-and-discover) succeeded. It does not mean the service is reachable now. |
| `DEGRADED` | The last `TEST CONNECTOR` failed. Only the next `TEST` changes it. |

The server also knows the names `CREATING`, `VALIDATING`, `DISCONNECTED`, `DISABLED` and `ARCHIVED`, but no statement
puts a connector into those states in this release. A failing `SELECT` or `EXPORT` does not change the status.

## SHOW CONNECTOR CAPABILITIES {#capabilities}

One row per connector and capability: `name` and `capability`. The capabilities belong to the type:

| Type | Capabilities |
|---|---|
| `REST` | `READ`, `WRITE`, `SCHEMA_DISCOVERY` |
| `POSTGRES` | `READ`, `WRITE`, `SCHEMA_DISCOVERY`, `CDC` |
| `S3` | `READ`, `WRITE` |

`CDC` is listed for PostgreSQL but change data capture is not implemented. `EXPORT` checks for `WRITE`, which every
type has.

```sql
SHOW CONNECTOR CAPABILITIES crm;
```

```result
name  capability
----  ----------------
crm   READ
crm   WRITE
crm   SCHEMA_DISCOVERY
(3 rows)
```

An unknown connector gives an empty result, not an error:

```sql
SHOW CONNECTOR CAPABILITIES nosuch;
```

```result
name  capability
----  ----------
(0 rows)
```

## SHOW CONNECTOR STATUS {#status-statement}

One row per connector with the outcome of the **last** `TEST CONNECTOR`:

| Column | Meaning |
|---|---|
| `name` | The connector. |
| `status` | `ACTIVE` or `DEGRADED`; see [status values](#status). |
| `last_test_ok` | `true` or `false`. `false` also when the connector has never been tested. |
| `last_test_latency_ms` | Latency of that test, in milliseconds; `0` when never tested. |
| `last_test_message` | The test's message; empty when never tested. |

```sql
SHOW CONNECTOR STATUS;
```

```result
name       status  last_test_ok  last_test_latency_ms  last_test_message
---------  ------  ------------  --------------------  -----------------
crm        ACTIVE  false         0
lake       ACTIVE  false         0
warehouse  ACTIVE  false         0
(3 rows)
```

After a test (the address below is not a URL, so the test fails the same way every time):

```sql
CREATE CONNECTOR malformed TYPE REST BASE_URL 'crm.example.com';
TEST CONNECTOR malformed;
SHOW CONNECTOR STATUS malformed;
```

```result
name       status    last_test_ok  last_test_latency_ms  last_test_message
---------  --------  ------------  --------------------  ---------------------------
malformed  DEGRADED  false         0                     REST connector: invalid URL
(1 row)
```

The status, the last test result and the metrics are not stored: they start again (`ACTIVE`, never tested, zero
counters) when the server restarts.

## SHOW CONNECTOR METRICS {#metrics}

What each connector has been asked to do since it was created or the server last started. The counters are
in memory only.

| Column | Meaning |
|---|---|
| `name` | The connector. |
| `operations` | Every driver call: tests, discoveries, reads and writes, successful or not. |
| `reads` | `SELECT ... FROM CONNECTOR` and `INSERT ... SELECT ... FROM CONNECTOR` calls that reached the connector, successful or not. |
| `writes` | `EXPORT` calls that reached the connector. An export of an empty table in `APPEND` mode counts, with 0 rows. |
| `rows_read` | Rows returned by successful reads. |
| `rows_written` | Rows sent by successful exports. |
| `tests` | `TEST CONNECTOR` calls. |
| `discoveries` | `DISCOVER SCHEMA` calls. |
| `failures` | Calls that raised an exception, plus tests that returned `ok` = `false`. |
| `avg_latency_ms` | Total latency of all operations divided by `operations`, rounded down. |
| `last_latency_ms` | Latency of the latest operation. |
| `last_error` | The message of the latest operation if it failed; empty if it succeeded. A later success clears it. |
| `last_used_at` | UTC time of the latest operation, `YYYY-MM-DD HH:MM:SS`; empty if the connector was never used. |

Authentication errors and rate limits are not told apart from other failures: they are all in `failures`. A statement
that fails before it reaches the connector (an unknown table in an `EXPORT`, an unknown connector name) is not counted.
A `SELECT` is counted as a read when the connector returned rows, even if the statement then fails, for example on an
unknown column.

A connector that was never used (`crm` was not tested or read on this page):

```sql
SHOW CONNECTOR METRICS crm;
```

```result
name  operations  reads  writes  rows_read  rows_written  tests  discoveries  failures  auth_failures  rate_limits  server_errors  network_errors  avg_latency_ms  last_latency_ms  last_error  last_used_at
----  ----------  -----  ------  ---------  ------------  -----  -----------  --------  -------------  -----------  -------------  --------------  --------------  ---------------  ----------  ------------
crm   0           0      0       0          0             0      0            0         0              0            0              0               0               0
(1 row)
```

A connector after a failed test, a discovery and a failed read. First the activity (the `SELECT` fails because the
`BASE_URL` has no `://`):

```sql error="REST connector: invalid URL"
CREATE CONNECTOR flaky TYPE REST BASE_URL 'flaky.example.com' SCHEMA 'items';
TEST CONNECTOR flaky;
DISCOVER SCHEMA FROM CONNECTOR flaky;
SELECT * FROM CONNECTOR flaky.items;
```

Then the metrics. The last column is the wall-clock time of the call, so it differs on every run; the output below is
as captured:

```sql
SHOW CONNECTOR METRICS flaky;
```

```text
name   operations  reads  writes  rows_read  rows_written  tests  discoveries  failures  avg_latency_ms  last_latency_ms  last_error                   last_used_at
-----  ----------  -----  ------  ---------  ------------  -----  -----------  --------  --------------  ---------------  ---------------------------  -------------------
flaky  3           1      0       0          0             1      1            2         0               0                REST connector: invalid URL  2026-12-01 08:28:21
(1 row)
```

## DESCRIBE CONNECTOR {#describe}

Returns `field` and `value` rows: `name`, `type`, `status`, `auth`, then every stored property, then `capabilities`
as one comma-separated value. Properties come in no guaranteed order. The values of properties named `PASSWORD`,
`API_KEY`, `SECRET_KEY`, `ACCESS_KEY`, `TOKEN` or `SECRET` (in any letter case) are shown as `***`; an empty value is
shown empty. A property that refers to a stored secret, such as `API_KEY 'SECRET orders_key'`, is also shown as
`***`, so the secret's name is not revealed.

```sql
DESCRIBE CONNECTOR warehouse;
```

```result
field         value
------------  -------------------------------
name          warehouse
type          POSTGRES
status        ACTIVE
auth          ANONYMOUS
PASSWORD      ***
USER          reader
DATABASE      sales
PORT          5432
HOST          db.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY,CDC
(10 rows)
```

## Errors {#errors}

`DESCRIBE` of an unknown connector is an error (unlike the `SHOW` statements, which return no rows). The message carries
a different prefix from the other connector statements:

```sql error="Execution error: Unknown connector: nosuch"
DESCRIBE CONNECTOR nosuch;
```

## See also {#see-also}

- [TEST CONNECTOR and DISCOVER SCHEMA](/docs/data-integration/connectors/test-and-discover)
- [Secrets and connectors](/docs/data-integration/connectors/secrets-and-connectors)
- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
