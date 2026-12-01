---
title: "TimeSeries"
sidebar_position: 14
description: "A durable table for time-stamped measurements."
doc_type: reference
---

`DateTime` is UTC with second precision.

## Syntax {#syntax}

```syntax
CREATE TABLE <table> (...) ENGINE = TimeSeries [STORAGE_UNIT <unit>]
```

## Example {#example}

```sql
CREATE DATABASE docs_engine;
USE docs_engine;
CREATE TABLE t (ts DateTime, v Float64) ENGINE = TimeSeries;
INSERT INTO t VALUES ('2025-01-01 00:00:00', 1.5), ('2025-01-01 00:01:00', 2.5);
SELECT * FROM t ORDER BY ts;
```

```result
ts                   v
-------------------  ---
2025-01-01 00:00:00  1.5
2025-01-01 00:01:00  2.5
(2 rows)
```
