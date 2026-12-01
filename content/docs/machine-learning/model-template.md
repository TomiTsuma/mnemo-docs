---
title: "Model template"
sidebar_position: 16
description: "A reusable description of a model type, algorithm and hyperparameters."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE MODEL_TEMPLATE <name> TYPE <type> [FRAMEWORK <framework>] [ALGORITHM <name>] [HYPERPARAMS(...)]
SHOW MODEL_TEMPLATES
DESCRIBE MODEL_TEMPLATE <name>
DROP MODEL_TEMPLATE <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE MODEL_TEMPLATE logistic TYPE CLASSIFICATION FRAMEWORK SKLEARN ALGORITHM LogisticRegression HYPERPARAMS(C=0.5);
SHOW MODEL_TEMPLATES;
DESCRIBE MODEL_TEMPLATE logistic;
```
