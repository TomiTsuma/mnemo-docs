---
title: "Vector index"
sidebar_position: 12
description: "A vector index definition over an embedding column."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only. There is no vector similarity query.

## Syntax {#syntax}

```syntax
CREATE VECTOR_INDEX <name> ON <table> (<column>) DIMENSIONS <n> METRIC <metric>
SHOW VECTOR_INDEXES
DESCRIBE VECTOR_INDEX <name>
DROP VECTOR_INDEX <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE customers (id Int64, email String, embedding String) ENGINE = Memory;
CREATE VECTOR_INDEX customer_vectors ON customers (embedding) DIMENSIONS 1536 METRIC COSINE;
SHOW VECTOR_INDEXES;
DESCRIBE VECTOR_INDEX customer_vectors;
```
