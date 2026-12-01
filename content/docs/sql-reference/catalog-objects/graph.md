---
title: "Graph"
sidebar_position: 14
description: "A named graph definition."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only. There is no graph query language.

## Syntax {#syntax}

```syntax
CREATE GRAPH <graph>
SHOW GRAPHS
DESCRIBE GRAPH <graph>
DROP GRAPH <graph>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE GRAPH customer_network;
SHOW GRAPHS;
DESCRIBE GRAPH customer_network;
```
