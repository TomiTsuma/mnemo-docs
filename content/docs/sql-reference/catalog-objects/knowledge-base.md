---
title: "Knowledge base"
sidebar_position: 13
description: "A knowledge base definition that names a vector index."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only.

## Syntax {#syntax}

```syntax
CREATE KNOWLEDGE_BASE <name> VECTOR_INDEX <index>
SHOW KNOWLEDGE_BASES
DESCRIBE KNOWLEDGE_BASE <name>
DROP KNOWLEDGE_BASE <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE customers (id Int64, email String, embedding String) ENGINE = Memory;
CREATE VECTOR_INDEX customer_vectors ON customers (embedding) DIMENSIONS 1536 METRIC COSINE;
CREATE KNOWLEDGE_BASE finance VECTOR_INDEX customer_vectors;
SHOW KNOWLEDGE_BASES;
DESCRIBE KNOWLEDGE_BASE finance;
```
