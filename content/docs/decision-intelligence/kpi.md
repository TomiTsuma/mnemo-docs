---
title: "KPI"
sidebar_position: 11
description: "A metric compared with a target."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE KPI [IF NOT EXISTS] <kpi> ON <metric> TARGET <number> [DIRECTION {ABOVE | BELOW}]
SELECT KPI <kpi>
SHOW KPIS
SHOW KPI HISTORY [<kpi>] [LIMIT <n>]
DESCRIBE KPI <kpi>
DROP KPI [IF EXISTS] <kpi>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE sales (id Int64, region String, amount Float64) ENGINE = Part;
INSERT INTO sales VALUES (1, 'EMEA', 120), (2, 'APAC', 80);
CREATE METRIC revenue AS SUM(amount) FROM sales;
CREATE KPI revenue_goal ON revenue TARGET 500 DIRECTION ABOVE;
SHOW KPIS;
DESCRIBE KPI revenue_goal;
SELECT KPI revenue_goal;
```
