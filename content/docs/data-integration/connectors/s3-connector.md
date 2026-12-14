---
title: "S3 connector"
sidebar_label: "S3 connector"
sidebar_position: 5
description: "The S3 connector lists, reads and writes CSV, JSON-lines and Parquet objects in Amazon S3, MinIO and other S3-compatible stores."
doc_type: reference
---

`TYPE S3` connects to an S3-compatible object store (Amazon S3, MinIO, Ceph and others). It can
[test](/docs/data-integration/connectors/test-and-discover) access to a bucket, list its objects,
[read](/docs/data-integration/connectors/reading-from-a-connector) a CSV, JSON-lines or Parquet object and
[export](/docs/data-integration/connectors/export-to-a-connector) rows to one.

## Syntax {#syntax}

```syntax
CREATE CONNECTOR [IF NOT EXISTS] <name> TYPE S3
    BUCKET '<bucket>' ENDPOINT '<url>'
    ACCESS_KEY '<key>' SECRET_KEY '<secret>'
    [REGION '<region>']
    [PREFIX '<key prefix>']
```

| Property | Required | Default | Meaning |
|---|---|---|---|
| `BUCKET` | required | | Bucket name. It must already exist. |
| `ENDPOINT` | required | | Service URL, for example `http://minio:9000` or `https://s3.eu-west-1.amazonaws.com`. |
| `ACCESS_KEY` | required to connect | | Shown as `***`. May name a [stored secret](/docs/data-integration/connectors/secrets-and-connectors). |
| `SECRET_KEY` | required to connect | | Shown as `***`. May name a stored secret. |
| `REGION` | optional | `us-east-1` | Used to sign requests. Amazon S3 needs the bucket's real region. |
| `PREFIX` | optional | | Limits `DISCOVER SCHEMA` to keys that start with it. |

Requests use path-style addressing (`<ENDPOINT>/<BUCKET>/<key>`) and AWS Signature Version 4.

## Resources {#resources}

A resource is an object key, written as a quoted string because keys contain `/` and `.`:
`lake.'exports/orders.csv'`. The format follows the extension:

| Key ends in | Format |
|---|---|
| `.csv` | CSV with a header row (RFC 4180: quoted fields, `""` for a quote, newlines inside quotes) |
| `.jsonl`, `.ndjson` | One flat JSON object per line; the columns are the keys in order of first appearance |
| `.parquet` | Apache Parquet, flat tables only (see [Parquet](#parquet)) |

A key with any other extension is refused.

## Parquet {#parquet}

Mnemosyne reads and writes Parquet with its own codec, so no extra library is needed. It covers flat tables, which is
what a table export and most data-lake files are.

**Reading** supports:

- Plain and dictionary-encoded values, data pages v1 and v2, and the codecs `UNCOMPRESSED`, `SNAPPY` and `ZSTD`.
- The types boolean, 32- and 64-bit integers, `INT96` timestamps, float, double and string, with the date, timestamp
  (milliseconds, microseconds, nanoseconds) and unsigned-integer annotations. A date reads as `2025-03-01` and a
  timestamp as `2025-03-01 13:45:10`, with a fraction when it has one.
- Files with several row groups.

A file outside that is refused with a message that names the column or the feature, and is never read wrongly:
nested, repeated, `DECIMAL`, time and fixed-length columns, the `GZIP` codec, and the delta encodings.

**Writing** produces one `ZSTD`-compressed row group. Integer columns are written as `INT64`, floating-point columns
as `DOUBLE`, booleans as `BOOLEAN` and everything else as UTF-8 text (so `Date` and `DateTime` columns are written
as ISO text). `NULL` values are written as nulls. Other engines read these files without extra options.

## Examples {#examples}

```sql
CREATE CONNECTOR lake TYPE S3 BUCKET 'raw-events' ENDPOINT 'http://minio.example.com:9000' ACCESS_KEY 'AKIA123' SECRET_KEY 'abc/def' PREFIX 'exports/';
DESCRIBE CONNECTOR lake;
```

```result
field         value
------------  -----------------------------
name          lake
type          S3
status        ACTIVE
auth          ANONYMOUS
PREFIX        exports/
SECRET_KEY    ***
ACCESS_KEY    ***
ENDPOINT      http://minio.example.com:9000
BUCKET        raw-events
capabilities  READ,WRITE
(10 rows)
```

The examples below were run against MinIO with a bucket named `mnemo-s3`. They are marked `no-run` because the page
verifier has no object store to reach.

```sql no-run
CREATE CONNECTOR minio TYPE S3 BUCKET 'mnemo-s3' ENDPOINT 'http://host.docker.internal:19000' ACCESS_KEY 'minioadmin' SECRET_KEY 'minioadmin123' PREFIX 'docs/';
TEST CONNECTOR minio;
CREATE DATABASE docs_s3;
USE docs_s3;
CREATE TABLE orders (id Int64, customer String, total Float64, day Date);
INSERT INTO orders VALUES (1, 'acme', 10.5, '2025-03-01'), (2, 'globex, inc', 20, '2025-03-02');
EXPORT TABLE orders TO CONNECTOR minio.'docs/orders.csv' MODE OVERWRITE;
DISCOVER SCHEMA FROM CONNECTOR minio;
SELECT * FROM CONNECTOR minio.'docs/orders.csv';
```

Parquet works the same way. This was run against MinIO on Mnemosyne `0.1.0-rc4`:

```sql no-run
EXPORT TABLE orders TO CONNECTOR minio.'docs/orders.parquet' MODE OVERWRITE;
SELECT * FROM CONNECTOR minio.'docs/orders.parquet';
SELECT sum(CAST(total AS Float64)) AS revenue FROM CONNECTOR minio.'docs/orders.parquet';
```

```text
connector  resource             mode       rows
---------  -------------------  ---------  ----
minio      docs/orders.parquet  OVERWRITE  2
(1 row)

id  customer     total  day
--  -----------  -----  ----------
1   acme         10.5   2025-03-01
2   globex, inc  20     2025-03-02
(2 rows)

revenue
-------
30.5
(1 row)
```

```text
name   ok    latency_ms  message
-----  ----  ----------  ------------------------------------------------------------
minio  true  471         bucket 'mnemo-s3' reachable and the credentials are accepted
(1 row)

connector  resource         mode       rows
---------  ---------------  ---------  ----
minio      docs/orders.csv  OVERWRITE  2
(1 row)

resource
---------------
docs/orders.csv
(1 row)

id  customer     total  day
--  -----------  -----  ----------
1   acme         10.5   2025-03-01
2   globex, inc  20     2025-03-02
(2 rows)
```

## Behaviour {#behaviour}

- **Every column read is a `String`**, including from Parquet. Use `CAST`, or load into a typed table with
  `INSERT ... SELECT`. In JSON lines, `null` and a missing key both read as an empty string; a Parquet null reads as
  an empty string too.
- **`MODE OVERWRITE`** replaces the object with one `PUT`.
- **`MODE APPEND`** (the default) reads the object, adds the rows after it and writes it back, because S3 cannot
  append. It is **not safe against a concurrent writer**. Appending to a CSV or Parquet object whose columns differ
  from the exported ones is refused; appending to a missing object creates it. When a Parquet object is appended to,
  a null in a text column of its existing rows comes back as an empty string.
- **Objects are held in memory** while they are read or written.
- `DISCOVER SCHEMA` returns at most 10000 keys.

## Errors {#errors}

Failed requests report the HTTP status and the store's own error code and message.

| Message contains | Cause |
|---|---|
| `ACCESS_KEY and SECRET_KEY are required` | A key is missing. |
| `cannot reach <endpoint>` | Nothing answered at `ENDPOINT`. |
| `HTTP 403` | Wrong keys, or the wrong `REGION`. |
| `HTTP 404` | No such bucket or object. |
| `cannot tell the format` | The key does not end in `.csv`, `.jsonl`, `.ndjson` or `.parquet`. |
| `Parquet:` | The `.parquet` object is damaged, or uses something [not supported](#parquet); the message names it. |

```sql error="S3 connector: cannot reach http://127.0.0.1:1"
CREATE CONNECTOR offline_s3 TYPE S3 BUCKET 'b' ENDPOINT 'http://127.0.0.1:1' ACCESS_KEY 'k' SECRET_KEY 's';
SELECT * FROM CONNECTOR offline_s3.'a.csv';
```

```sql error="cannot tell the format"
SELECT * FROM CONNECTOR offline_s3.'a.txt';
```

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [EXPORT TABLE ... TO CONNECTOR](/docs/data-integration/connectors/export-to-a-connector)
- [PostgreSQL connector](/docs/data-integration/connectors/postgres-connector)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
