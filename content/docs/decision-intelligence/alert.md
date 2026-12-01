---
title: "Alert"
sidebar_position: 12
description: "Fires when a KPI misses its target."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE ALERT [IF NOT EXISTS] <alert> ON <kpi> [MESSAGE '<text>'] [EVERY <n> SECOND] [NOTIFY '<channel>']
ALTER ALERT <alert> SET EVERY = <n>, CHANNEL = '<channel>'
SELECT ALERT <alert>
SHOW ALERTS
SHOW ALERT HISTORY [FOR <alert>]
DESCRIBE ALERT <alert>
DROP ALERT [IF EXISTS] <alert>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE sales (id Int64, region String, amount Float64) ENGINE = Part;
INSERT INTO sales VALUES (1, 'EMEA', 120), (2, 'APAC', 80);
CREATE METRIC revenue AS SUM(amount) FROM sales;
CREATE KPI revenue_goal ON revenue TARGET 500 DIRECTION ABOVE;
CREATE ALERT revenue_low ON revenue_goal MESSAGE 'Revenue below target';
SHOW ALERTS;
DESCRIBE ALERT revenue_low;
SELECT ALERT revenue_low;
```
