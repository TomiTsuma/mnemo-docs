---
title: "Feature set"
sidebar_position: 10
description: "Names the table, key, features and target a model learns from."
doc_type: reference
---

A feature set cannot be dropped while a training job uses it.

## Syntax {#syntax}

```syntax
CREATE FEATURE_SET <fs> FROM <table> [ENTITY_KEY(<col>)] [FEATURES(<col>, ...)] TARGET <col>
SHOW FEATURE_SETS
DESCRIBE FEATURE_SET <fs>
DROP FEATURE_SET <fs>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE history (id Int64, tenure Int64, calls Int64, churn Int64) ENGINE = Memory;
INSERT INTO history VALUES (1,2,9,1),(2,40,1,0),(3,3,7,1),(4,36,0,0),(5,5,8,1),(6,50,2,0),(7,1,6,1),(8,44,1,0),(9,4,9,1),(10,38,2,0),(11,2,7,1),(12,47,0,0);
CREATE FEATURE_SET churn_features FROM history ENTITY_KEY(id) FEATURES(tenure, calls) TARGET churn;
SHOW FEATURE_SETS;
DESCRIBE FEATURE_SET churn_features;
```
