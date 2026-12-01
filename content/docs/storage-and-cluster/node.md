---
title: "Node"
sidebar_position: 13
description: "A server registered in the catalog."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE NODE <node> TYPE <type> ROLE <role>
REGISTER NODE <node> HOST '<host>' PORT <port>
DRAIN NODE <node>
REMOVE NODE [IF EXISTS] <node>
SHOW NODES | SHOW NODE_METRICS | SHOW NODE_CAPABILITIES
DESCRIBE NODE <node>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE NODE worker_01 TYPE COMPUTE ROLE WORKER;
REGISTER NODE worker_02 HOST '127.0.0.1' PORT 9001;
SHOW NODES;
DESCRIBE NODE worker_02;
DRAIN NODE worker_01;
REMOVE NODE worker_01;
```
