---
title: "Schema"
sidebar_position: 10
description: "A named schema recorded under a database."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only. Tables are addressed as `database.table`; a schema does not add a name level.

## Syntax {#syntax}

```syntax
CREATE SCHEMA <schema> IN DATABASE <database>
SHOW SCHEMAS
DESCRIBE SCHEMA <schema>
DROP SCHEMA <schema>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE SCHEMA finance IN DATABASE docs_e;
SHOW SCHEMAS;
DESCRIBE SCHEMA finance;
```
