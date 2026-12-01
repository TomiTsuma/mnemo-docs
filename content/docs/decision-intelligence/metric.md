---
title: "Metric"
sidebar_position: 10
description: "A stored aggregate over a table."
doc_type: reference
---

The table and columns are checked at creation. The metric is evaluated in its own database.

## Syntax {#syntax}

```syntax
CREATE METRIC [IF NOT EXISTS] <metric> AS <aggregate> FROM <table> [WHERE <condition>]
SELECT METRIC <metric>
SHOW METRICS
DESCRIBE METRIC <metric>
DROP METRIC [IF EXISTS] <metric>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE sales (id Int64, region String, amount Float64) ENGINE = Part;
INSERT INTO sales VALUES (1, 'EMEA', 120), (2, 'APAC', 80);
CREATE METRIC revenue AS SUM(amount) FROM sales;
SHOW METRICS;
DESCRIBE METRIC revenue;
SELECT METRIC revenue;
```
