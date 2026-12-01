---
title: "Index"
sidebar_position: 11
description: "A secondary index definition on table columns."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only.

## Syntax {#syntax}

```syntax
CREATE INDEX <index> ON <table> (<column>, ...) TYPE <type>
SHOW INDEXES
DESCRIBE INDEX <index>
DROP INDEX <index>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE customers (id Int64, email String, embedding String) ENGINE = Memory;
CREATE INDEX idx_customer ON customers (id, email) TYPE BTREE;
SHOW INDEXES;
DESCRIBE INDEX idx_customer;
```
