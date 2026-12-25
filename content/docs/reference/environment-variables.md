---
title: "Environment variables"
sidebar_position: 2
description: "Environment variables in Mnemosyne."
doc_type: reference
---

## Environment variables {#environment}

| Variable | Meaning | Default |
|---|---|---|
| `MNEMO_ADMIN_PASSWORD` | Password of `admin`, required on a secure server's first start | none |
| `MNEMO_SECRET_KEY` | Key that encrypts secrets. **Set your own**: otherwise a key built into the program is used | built in |
| `MNEMO_CATALOG_DIR` | Catalog directory (users, definitions, journal) | `mnemo_catalog` (`/app/mnemo_catalog` in the image) |
| `MNEMO_TIME_TRAVEL_DIR` | Where [database time travel](/docs/sql-reference/statements/time-travel-database) keeps its commit logs and checkpoints | `time_travel` inside the catalog directory (so on the `/app/mnemo_catalog` volume in the image) |
| `MNEMO_MAX_REQUEST_BYTES` | Largest request (headers and body) a client may send; larger ones are refused | `65536`; at most 256 MiB |
| `MNEMO_MODELS_DIR` | Trained models | `mnemo_models` (`/app/mnemo_models` in the image) |
| `MNEMO_PYTHON` | Python interpreter of the model runtime | set by the image |
| `MNEMO_ML_RUNTIME` | Path of the model runtime script | set by the image |
| `MNEMO_ML_TRAIN_TIMEOUT_SECONDS` | Limit for training and tuning | `3600` |
| `MNEMO_ML_TIMEOUT_SECONDS` | Limit for other model actions | `300` |
| `MNEMO_LLM_MODEL`, `MNEMO_NL_MODEL` | Optional language models for generation and `ASK` | none |
| `MNEMO_QUERY_TIMEOUT_SECONDS` | Statement time limit; `0` disables it | `300` |
| `MNEMO_MAX_JOIN_ROWS` | Largest number of rows a join may produce | `50000000` |
| `MNEMO_LOCK_WAIT_SECONDS` | How long a request waits for the running statement before `503` | `30` |
| `MNEMO_MAX_CONNECTIONS` | Concurrent connections | `256` |
| `MNEMO_READ_TIMEOUT_SECONDS` | How long a connection may stall | `30` |
| `MNEMO_PART_MAINTENANCE_SECONDS` | Interval of `Part` compaction and cleanup; `0` disables it | `300` |
| `MNEMO_REMOTE_STATE` | Object-storage location that mirrors the catalog | none |
| `MNEMO_REMOTE_STATE_ENDPOINT` | S3-compatible endpoint, required with `MNEMO_REMOTE_STATE` | none |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_DEFAULT_REGION` | Object-storage credentials and region | none |
| `MNEMO_TRACE_PARSER`, `MNEMO_TRACE_PHASES` | Diagnostic tracing when set | unset |
