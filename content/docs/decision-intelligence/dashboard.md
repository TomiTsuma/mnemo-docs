---
title: "Dashboard"
sidebar_position: 17
description: "A titled layout of visualizations."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE DASHBOARD <name> [TITLE '<title>'] [REFRESH ...] [PARAMETERS (...)] LAYOUT (ROW 1 (WIDGET <visualization> WIDTH <n>, ...), ...)
SHOW DASHBOARDS
DESCRIBE DASHBOARD <name>
DROP DASHBOARD <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE sales (id Int64, region String, amount Float64) ENGINE = Part;
INSERT INTO sales VALUES (1, 'EMEA', 120), (2, 'APAC', 80);
CREATE METRIC revenue AS SUM(amount) FROM sales;
CREATE VISUALIZATION revenue_card TYPE KPI_CARD ON METRIC revenue;
CREATE DASHBOARD overview TITLE 'Overview' LAYOUT (ROW 1 (WIDGET revenue_card WIDTH 12));
SHOW DASHBOARDS;
DESCRIBE DASHBOARD overview;
```
