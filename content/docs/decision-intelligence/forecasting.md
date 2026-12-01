---
title: "Forecasting and asking questions"
sidebar_position: 2
description: "Project a metric forward with FORECAST and ask plain-language questions with ASK."
doc_type: reference
---

## FORECAST {#forecast}

```syntax
FORECAST [METRIC | KPI] <name> HORIZON <n> [<unit>] [MODEL {LINEAR | ETS}] [CONFIDENCE <0..1>]
```

`LINEAR` fits a straight-line trend. `ETS` is exponential smoothing (Holt, "Forecasting seasonals and trends by
exponentially weighted moving averages", 1957, reprinted in *International Journal of Forecasting* 20(1), 2004) as
implemented by `ExponentialSmoothing` in `statsmodels`, with an additive trend when at least four points exist. The
interval comes from the in-sample residuals, widened with the square root of the step, so treat it as an
approximation. A failure is reported; the server never substitutes one algorithm for the other. Hyndman and
Athanasopoulos, *Forecasting: Principles and Practice*, 3rd edition, 2021, compares the methods.

A forecast is fitted to the **recorded history of a KPI** that watches the metric: each `SELECT KPI` stores one
point, and at least two are needed.

```sql
CREATE DATABASE docs_fc;
USE docs_fc;
CREATE TABLE sales (amount Float64) ENGINE = Memory;
CREATE METRIC revenue AS SUM(amount) FROM sales;
CREATE KPI revenue_goal ON revenue TARGET 1000 DIRECTION ABOVE;
INSERT INTO sales VALUES (100);
SELECT KPI revenue_goal;
INSERT INTO sales VALUES (20);
SELECT KPI revenue_goal;
INSERT INTO sales VALUES (22);
SELECT KPI revenue_goal;
INSERT INTO sales VALUES (18);
SELECT KPI revenue_goal;
FORECAST METRIC revenue HORIZON 3 DAYS MODEL LINEAR CONFIDENCE 0.90;
```

Example output. The timestamps count forward from the moment the statement runs:

```text
step  timestamp            forecast  lower_bound  upper_bound  confidence
----  -------------------  --------  -----------  -----------  ----------
1     2026-12-02 10:28:24  181       177.9228     184.0772     0.9
2     2026-12-03 10:28:24  201.2     197.4564     204.9436     0.9
3     2026-12-04 10:28:24  221.4     216.9195     225.8805     0.9
(3 rows)
```

Without that history the statement fails:

```sql error="history points"
CREATE METRIC order_count AS COUNT(*) FROM sales;
FORECAST METRIC order_count HORIZON 3 DAYS;
```

## ASK {#ask}

```syntax
ASK '<question>'
```

`ASK` maps a question to catalog lookups, analytical queries or forecasts. It answers a limited set of question
shapes and reports an error when it cannot analyse one. Check the generated analysis before acting on it.

```sql no-run
ASK 'what tables exist in the database?';
```
