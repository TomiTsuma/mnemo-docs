---
title: "Insight"
sidebar_position: 13
description: "A recorded observation, optionally about a metric."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE INSIGHT <name> ABOUT '<text>' [ON METRIC <metric>] [STATUS '<status>']
ALTER INSIGHT <name> SET STATUS = '<status>'
SHOW INSIGHTS
DESCRIBE INSIGHT <name>
DROP INSIGHT <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE sales (id Int64, region String, amount Float64) ENGINE = Part;
INSERT INTO sales VALUES (1, 'EMEA', 120), (2, 'APAC', 80);
CREATE METRIC revenue AS SUM(amount) FROM sales;
CREATE INSIGHT revenue_dip ABOUT 'Revenue fell in APAC' ON METRIC revenue;
ALTER INSIGHT revenue_dip SET STATUS = 'acknowledged';
SHOW INSIGHTS;
DESCRIBE INSIGHT revenue_dip;
```
