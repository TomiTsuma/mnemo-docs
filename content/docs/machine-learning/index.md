---
title: "Machine learning"
sidebar_label: "Machine learning"
sidebar_position: 7
description: "Define features, train, tune, evaluate, deploy and call models with SQL."
doc_type: reference
---

Training and inference run in a Python process that the server starts for each request. The image ships
scikit-learn, XGBoost, statsmodels and Optuna.

```mermaid
flowchart LR
  T[Table] --> F[Feature set] --> J[Training job] --> V[Model version] --> P[PREDICT]
  M[Model] --> J
  J --> U[Tuning job] --> V
  V --> E[Endpoint]
```

## Define {#define}

```syntax
CREATE FEATURE_SET <fs> FROM <table> [ENTITY_KEY(<col>)] [FEATURES(<col>, ...)] TARGET <col>
CREATE DATASET <name> FROM {<table> | '<file path>'}
CREATE MODEL [IF NOT EXISTS] <model> TYPE {CLASSIFICATION | REGRESSION | FORECASTING}
CREATE TRAINING_JOB <job> MODEL <model> FEATURE_SET <fs> [FRAMEWORK {SKLEARN | XGBOOST}]
    [ALGORITHM <name>] [OBJECTIVE <metric>] [HYPERPARAMS(<k>=<v>, ...)]
CREATE TUNING_JOB <name> TRAINING_JOB <job> STRATEGY {GRID | RANDOM | OPTUNA} TRIALS <n>
    [OBJECTIVE <metric>] [SEARCH_SPACE(<k>='<low>..<high>', ...)]
```

The table, its columns, the model, the feature set and the dataset are checked when the statement runs. With
`FRAMEWORK SKLEARN`, `ALGORITHM` is a scikit-learn estimator class name and an unknown name is an error. `TRIALS 0`
is a syntax error.

## Run {#run}

```syntax
RUN TRAINING_JOB <job>
RUN TUNING_JOB <job>
EVALUATE MODEL <model>:<version>
COMPARE MODELS <model>:<version>, <model>:<version>
PREDICT MODEL <model>:<version> {WITH (<feature>=<value>, ...) | FOR (<key>=<value>) | FROM <table>}
DEPLOY MODEL <model>:<version> ...
GENERATE ...
SHOW MODELS | SHOW MODEL VERSIONS <model> | SHOW MODEL_ENDPOINTS | SHOW MODEL_TEMPLATES
SHOW FEATURE_SETS | SHOW DATASETS | SHOW TRAINING_JOBS | SHOW TUNING_JOBS
DESCRIBE {MODEL | FEATURE_SET | DATASET | TRAINING_JOB | TUNING_JOB} <name>
```

`PREDICT ... WITH` refuses a missing feature and a non-numeric value for a numeric feature. `PREDICT ... FROM`
replaces the table `<model>_predictions` on every run. `RUN` statements can take long; other statements are not
blocked while the model runtime works. Limits are set by `MNEMO_ML_TRAIN_TIMEOUT_SECONDS` and
`MNEMO_ML_TIMEOUT_SECONDS`.

## Classification example {#classification}

```sql
CREATE DATABASE docs_ml;
USE docs_ml;
CREATE TABLE customers (customer_id Int64, tenure Int64, support_calls Int64, churn Int64) ENGINE = Part;
INSERT INTO customers VALUES (1,2,9,1),(2,40,1,0),(3,3,7,1),(4,36,0,0),(5,5,8,1),(6,50,2,0),(7,1,6,1),(8,44,1,0),(9,4,9,1),(10,38,2,0),(11,2,7,1),(12,47,0,0),(13,6,8,1),(14,41,1,0),(15,3,9,1),(16,39,2,0),(17,2,8,1),(18,45,1,0),(19,5,7,1),(20,42,0,0);
CREATE FEATURE_SET churn_features FROM customers ENTITY_KEY(customer_id) FEATURES(tenure, support_calls) TARGET churn;
CREATE MODEL churn TYPE CLASSIFICATION;
CREATE TRAINING_JOB train_churn MODEL churn FEATURE_SET churn_features FRAMEWORK SKLEARN ALGORITHM LogisticRegression;
RUN TRAINING_JOB train_churn;
PREDICT MODEL churn:1 WITH (tenure=2, support_calls=8);
```

```result
entity_key  prediction  confidence  model_version
----------  ----------  ----------  -------------
            1           0.999327    v1
(1 row)
```

```sql error
PREDICT MODEL churn:1 WITH (tenure=2);
```

```result
Error: Exception: Prediction failed: missing feature value(s): ['support_calls']; the model needs ['tenure', 'support_calls']
```

A model cannot be dropped while a job or endpoint refers to it. `DROP MODEL <model> CASCADE` removes those first,
with the trained artifacts.

```sql error
DROP MODEL churn;
```

```result
Error: Exception: Cannot drop model churn: training job train_churn uses it. Drop that first.
```

## Forecasting models {#forecasting}

A `FORECASTING` model takes a feature set with only a `TARGET`, and `ALGORITHM LINEAR` or `ETS`. Predict with a
horizon. Tuning is rejected for this type.

```sql
CREATE TABLE series (step Int64, amount Float64) ENGINE = Memory;
INSERT INTO series VALUES (1,10),(2,13),(3,15),(4,18),(5,21),(6,23),(7,26),(8,29);
CREATE FEATURE_SET series_fs FROM series TARGET amount;
CREATE MODEL trend TYPE FORECASTING;
CREATE TRAINING_JOB train_trend MODEL trend FEATURE_SET series_fs ALGORITHM LINEAR;
RUN TRAINING_JOB train_trend;
PREDICT MODEL trend:1 WITH (horizon=3);
```

```result
entity_key  prediction  confidence  model_version
----------  ----------  ----------  -------------
1           31.4286     0.950000    v1
2           34.1071     0.950000    v1
3           36.7857     0.950000    v1
(3 rows)
```

For hyperparameter search background see Bergstra and Bengio, "Random search for hyper-parameter optimization",
*JMLR* 13, 2012, and Akiba et al., "Optuna: a next-generation hyperparameter optimization framework", *KDD* 2019.
