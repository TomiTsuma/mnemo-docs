---
title: "Training job"
sidebar_position: 13
description: "How to train a model: feature set, framework, algorithm and settings."
doc_type: reference
---

Each successful run adds a model version.

## Syntax {#syntax}

```syntax
CREATE TRAINING_JOB <job> MODEL <model> FEATURE_SET <fs> [FRAMEWORK {SKLEARN | XGBOOST}]
    [ALGORITHM <name>] [OBJECTIVE <metric>] [HYPERPARAMS(<k>=<v>, ...)]
RUN TRAINING_JOB <job>
SHOW TRAINING_JOBS
DESCRIBE TRAINING_JOB <job>
DROP TRAINING_JOB <job>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE history (id Int64, tenure Int64, calls Int64, churn Int64) ENGINE = Memory;
INSERT INTO history VALUES (1,2,9,1),(2,40,1,0),(3,3,7,1),(4,36,0,0),(5,5,8,1),(6,50,2,0),(7,1,6,1),(8,44,1,0),(9,4,9,1),(10,38,2,0),(11,2,7,1),(12,47,0,0);
CREATE FEATURE_SET churn_features FROM history ENTITY_KEY(id) FEATURES(tenure, calls) TARGET churn;
CREATE MODEL churn TYPE CLASSIFICATION;
CREATE TRAINING_JOB train_churn MODEL churn FEATURE_SET churn_features FRAMEWORK SKLEARN ALGORITHM LogisticRegression;
RUN TRAINING_JOB train_churn;
SHOW TRAINING_JOBS;
DESCRIBE TRAINING_JOB train_churn;
```
