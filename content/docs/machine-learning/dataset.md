---
title: "Dataset"
sidebar_position: 11
description: "A named data source for model work: a table or a file."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE DATASET <name> FROM {<table> | '<file path>'}
SHOW DATASETS
DESCRIBE DATASET <name>
DROP DATASET <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE history (id Int64, tenure Int64, calls Int64, churn Int64) ENGINE = Memory;
INSERT INTO history VALUES (1,2,9,1),(2,40,1,0),(3,3,7,1),(4,36,0,0),(5,5,8,1),(6,50,2,0),(7,1,6,1),(8,44,1,0),(9,4,9,1),(10,38,2,0),(11,2,7,1),(12,47,0,0);
CREATE DATASET churn_data FROM history;
SHOW DATASETS;
DESCRIBE DATASET churn_data;
```
