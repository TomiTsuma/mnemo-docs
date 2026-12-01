---
title: "What Mnemosyne is"
sidebar_position: 1
description: "What Mnemosyne is in Mnemosyne."
doc_type: reference
---

## What it is {#what}

A single server, written in C++23, that stores tables, runs analytical SQL and manages decision-support objects in
one catalog. Programs talk to it over [HTTP](/docs/interfaces/http-api). Model training and inference run in a
bundled Python runtime (scikit-learn, XGBoost, statsmodels, Optuna).

```mermaid
flowchart LR
  C[Your program] -->|HTTP 1143| S[Server]
  S --> P[Parser and executor]
  P --> E[(Table engines)]
  P --> K[(Catalog and journal)]
  P --> M[Python model runtime]
```
