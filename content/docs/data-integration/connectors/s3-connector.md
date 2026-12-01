---
title: "S3 connector"
sidebar_label: "S3 connector"
sidebar_position: 5
description: "The S3 connector type: the properties it takes, what is validated, and what is not implemented yet."
doc_type: reference
---

`TYPE S3` defines an S3-compatible object store (Amazon S3, MinIO and similar) as a connector. As with the
[PostgreSQL connector](/docs/data-integration/connectors/postgres-connector), the type is a **catalog entry only** in
this release: the definition is stored and validated, and no connection is ever made. Reading, exporting and
schema discovery fail with a "not implemented" error.

## Syntax {#syntax}

```syntax
CREATE CONNECTOR [IF NOT EXISTS] <name> TYPE S3
    BUCKET '<bucket>' ENDPOINT '<url>'
    [REGION '<region>']
    [PATH '<prefix>']
    [ACCESS_KEY '<key>' SECRET_KEY '<secret>']
    [AUTH <auth_method>]
```

| Property | Required | Default | Meaning |
|---|---|---|---|
| `BUCKET` | required | | Bucket name. |
| `ENDPOINT` | required | | The service URL, for example `http://minio.example.com:9000`. Stored, never contacted. |
| `REGION` | optional | | Region name. Stored only. |
| `PATH` | optional | | A key prefix. Stored only. |
| `ACCESS_KEY` | optional | | Shown as `***` by `DESCRIBE CONNECTOR`. |
| `SECRET_KEY` | optional | | Shown as `***` by `DESCRIBE CONNECTOR`. |
| `AUTH` | optional | `ANONYMOUS` | Recorded only; `IAM_ROLE` is the natural value but changes nothing. |

`BUCKET` is checked before `ENDPOINT`; the first one missing or empty is reported.

## Capabilities {#capabilities}

An S3 connector advertises `READ` and `WRITE`. Neither is implemented.

## Examples {#examples}

```sql
CREATE CONNECTOR lake TYPE S3 BUCKET 'raw-events' ENDPOINT 'http://minio.example.com:9000' REGION 'eu-west-1' ACCESS_KEY 'AKIA123' SECRET_KEY 'abc/def' PATH 'exports/' AUTH IAM_ROLE;
DESCRIBE CONNECTOR lake;
```

```result
field         value
------------  -----------------------------
name          lake
type          S3
status        ACTIVE
auth          IAM_ROLE
PATH          exports/
SECRET_KEY    ***
ACCESS_KEY    ***
REGION        eu-west-1
ENDPOINT      http://minio.example.com:9000
BUCKET        raw-events
capabilities  READ,WRITE
(11 rows)
```

```sql
SHOW CONNECTOR CAPABILITIES lake;
```

```result
name  capability
----  ----------
lake  READ
lake  WRITE
(2 rows)
```

`TEST CONNECTOR` validates the properties and nothing more:

```sql
TEST CONNECTOR lake;
```

```result
name  ok    latency_ms  message
----  ----  ----------  -----------------------------------------------
lake  true  0           S3 connector configuration valid (catalog only)
(1 row)
```

## Errors {#errors}

```sql error="S3 schema discovery is not implemented in Phase 1"
DISCOVER SCHEMA FROM CONNECTOR lake;
```

```sql error="SELECT FROM S3 connector is not implemented in Phase 1"
SELECT * FROM CONNECTOR lake.events;
```

```sql error="EXPORT TO S3 connector is not implemented in Phase 1"
CREATE DATABASE docs_s3;
USE docs_s3;
CREATE TABLE events (id Int64, kind String);
EXPORT TABLE events TO CONNECTOR lake;
```

## What was verified {#verified}

Everything above ran against a live server. A real S3 or MinIO interaction could not be verified, because the
product contains no code that makes one.

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [PostgreSQL connector](/docs/data-integration/connectors/postgres-connector)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
