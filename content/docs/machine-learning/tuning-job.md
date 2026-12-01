---
title: "Tuning job"
sidebar_position: 14
description: "Searches hyperparameters for a training job."
doc_type: reference
---

Tuning is refused for `FORECASTING` models.

## Syntax {#syntax}

```syntax
CREATE TUNING_JOB <name> TRAINING_JOB <job> STRATEGY {GRID | RANDOM | OPTUNA} TRIALS <n>
    [OBJECTIVE <metric>] [SEARCH_SPACE(<k>='<low>..<high>', ...)]
RUN TUNING_JOB <name>
SHOW TUNING_JOBS
DESCRIBE TUNING_JOB <name>
DROP TUNING_JOB <name>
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
CREATE TUNING_JOB sweep TRAINING_JOB train_churn STRATEGY RANDOM TRIALS 2 SEARCH_SPACE(C='0.1..2');
RUN TUNING_JOB sweep;
SHOW TUNING_JOBS;
DESCRIBE TUNING_JOB sweep;
```
