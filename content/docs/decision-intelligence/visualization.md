---
title: "Visualization"
sidebar_position: 16
description: "A stored chart definition over a query, metric or model."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE VISUALIZATION [IF NOT EXISTS] <name> TYPE <type> {AS <select> | ON METRIC <metric> | ON MODEL <model> KIND <kind>}
    [MAPPINGS (...)] [PROPERTIES (...)]
SHOW VISUALIZATIONS
DESCRIBE VISUALIZATION <name>
DROP VISUALIZATION <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE sales (id Int64, region String, amount Float64) ENGINE = Part;
INSERT INTO sales VALUES (1, 'EMEA', 120), (2, 'APAC', 80);
CREATE METRIC revenue AS SUM(amount) FROM sales;
CREATE VISUALIZATION by_region TYPE BAR AS SELECT region, SUM(amount) AS total FROM sales GROUP BY region MAPPINGS (X = region, Y = total);
CREATE VISUALIZATION revenue_card TYPE KPI_CARD ON METRIC revenue;
SHOW VISUALIZATIONS;
DESCRIBE VISUALIZATION by_region;
```
