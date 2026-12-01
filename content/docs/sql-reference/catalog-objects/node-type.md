---
title: "Node type"
sidebar_position: 15
description: "A kind of vertex in a graph definition."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only.

## Syntax {#syntax}

```syntax
CREATE NODE_TYPE <name> IN GRAPH <graph>
SHOW NODE_TYPES
DESCRIBE NODE_TYPE <name>
DROP NODE_TYPE <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE GRAPH customer_network;
CREATE NODE_TYPE customer IN GRAPH customer_network;
CREATE NODE_TYPE product IN GRAPH customer_network;
SHOW NODE_TYPES;
DESCRIBE NODE_TYPE customer;
```
