---
title: "Cluster"
sidebar_position: 14
description: "A named group of nodes."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE CLUSTER [IF NOT EXISTS] <cluster>
ALTER CLUSTER <cluster> ...
SHOW CLUSTERS | SHOW CLUSTER STATUS | SHOW CLUSTER METRICS
DESCRIBE CLUSTER <cluster>
DROP CLUSTER <cluster>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE CLUSTER analytics;
SHOW CLUSTERS;
DESCRIBE CLUSTER analytics;
```
