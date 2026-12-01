---
title: "Storage unit"
sidebar_position: 10
description: "Where table data is stored: a local path or an S3-compatible bucket."
doc_type: reference
---

In a container, put the path on a mounted volume. An S3 unit reads its credentials from the environment.

## Syntax {#syntax}

```syntax
CREATE STORAGE_UNIT <name> TYPE LOCAL PATH '<path>'
CREATE STORAGE_UNIT <name> TYPE S3 ENDPOINT '<url>' BUCKET '<bucket>' REGION '<region>'
SHOW STORAGE_UNITS | SHOW STORAGE UNIT CAPABILITIES | SHOW STORAGE_USAGE | SHOW STORAGE_METRICS
DESCRIBE STORAGE_UNIT <name>
DROP STORAGE_UNIT <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE STORAGE_UNIT local_archive TYPE LOCAL PATH '/tmp/archive';
CREATE TABLE old_events (id Int64) ENGINE = Part STORAGE_UNIT local_archive;
SHOW STORAGE_UNITS;
DESCRIBE STORAGE_UNIT local_archive;
```

A storage unit cannot be dropped while a table uses it:

```sql error
DROP STORAGE_UNIT local_archive;
```

```result
Error: Exception: Storage unit is in use: local_archive
```
