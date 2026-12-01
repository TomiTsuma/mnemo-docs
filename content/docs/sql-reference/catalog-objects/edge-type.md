---
title: "Edge type"
sidebar_position: 16
description: "A kind of relationship between two node types."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only.

## Syntax {#syntax}

```syntax
CREATE EDGE_TYPE <name> IN GRAPH <graph> FROM <node type> TO <node type>
SHOW EDGE_TYPES
DESCRIBE EDGE_TYPE <name>
DROP EDGE_TYPE <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE GRAPH customer_network;
CREATE NODE_TYPE customer IN GRAPH customer_network;
CREATE NODE_TYPE product IN GRAPH customer_network;
CREATE EDGE_TYPE purchased IN GRAPH customer_network FROM customer TO product;
SHOW EDGE_TYPES;
DESCRIBE EDGE_TYPE purchased;
```
