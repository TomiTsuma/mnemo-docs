---
title: "Decisions, notes, simulation and optimization"
sidebar_position: 3
description: "Record insights and recommendations, run decisions with human approval, and search what-if scenarios."
doc_type: reference
---

## Insights and recommendations {#notes}

```syntax
CREATE INSIGHT <name> ABOUT '<text>' [ON METRIC <metric>] [STATUS '<status>']
CREATE RECOMMENDATION <name> ABOUT '<text>'
ALTER INSIGHT <name> SET STATUS = '<status>'
SHOW INSIGHTS | SHOW RECOMMENDATIONS | SHOW DECISIONS
DESCRIBE INSIGHT <name>
```

## Decisions {#decisions}

```syntax
CREATE DECISION <name> DO '<statement>' WHEN '<condition>' [REQUIRES APPROVAL]
APPROVE DECISION <name>
EXECUTE DECISION <name>
DESCRIBE DECISION <name> | DROP DECISION <name>
```

A decision runs its statement when its condition holds, for example `'<metric> > <number>'` or
`'insight open on <metric>'`. With `REQUIRES APPROVAL` it will not run until it is approved.

```sql
CREATE DATABASE docs_dec;
USE docs_dec;
CREATE TABLE actions (code Int32) ENGINE = Memory;
CREATE DECISION add_capacity DO 'INSERT INTO actions VALUES (1)' WHEN '1 = 1' REQUIRES APPROVAL;
```

Executing it before approval does not run the statement. The reply reports the state:

```sql
EXECUTE DECISION add_capacity;
```

```result
name          status            reason
------------  ----------------  ----------------------------------------------------
add_capacity  PENDING_APPROVAL  Decision requires explicit approval before execution
(1 row)
```

```sql
APPROVE DECISION add_capacity;
EXECUTE DECISION add_capacity;
SELECT COUNT(*) AS actions_taken FROM actions;
```

```result
actions_taken
-------------
1
(1 row)
```

## SIMULATE and OPTIMIZE {#simulate-optimize}

```syntax
SIMULATE {METRIC | KPI} <name> SET <lever> = <value> [, ...]
OPTIMIZE METRIC <name> {MAXIMIZE | MINIMIZE} VARYING <lever> IN (<v>, ...) [SUBJECT TO ...] [AS RECOMMENDATION <name>]
```

A **lever** is a column that the metric's filter compares with a number. `SIMULATE` re-evaluates the metric with
that threshold changed; it does not model how demand would respond. `OPTIMIZE` tries the listed values (a grid
search) and fails if no combination satisfies the constraints. A column that is not a lever is refused.

```sql
CREATE TABLE orders (id Int64, price Float64, amount Float64) ENGINE = Memory;
INSERT INTO orders VALUES (1, 60, 60), (2, 120, 120), (3, 180, 180);
CREATE METRIC premium_revenue AS SUM(amount) FROM orders WHERE price >= 100;
SIMULATE METRIC premium_revenue SET price = 50;
```

```result
target           overrides   baseline  simulated  delta  delta_pct
---------------  ----------  --------  ---------  -----  ---------
premium_revenue  price = 50  300       360        60     20
(1 row)
```

```sql
OPTIMIZE METRIC premium_revenue MAXIMIZE VARYING price IN (50, 100, 150);
```

```result
price  premium_revenue  feasible  is_best
-----  ---------------  --------  -------
50     360              1         1
100    300              1         0
150    180              1         0
(3 rows)
```

## Visualizations {#visualizations}

```syntax
CREATE VISUALIZATION [IF NOT EXISTS] <name> TYPE <type> {AS <select> | ON METRIC <metric> | ON MODEL <model> KIND <kind>}
    [MAPPINGS (...)] [PROPERTIES (...)]
SHOW VISUALIZATIONS | SHOW DASHBOARDS
```

A visualization stores a chart definition that a client can fetch over the [HTTP API](/docs/interfaces/http-api).

```sql
CREATE VISUALIZATION order_values TYPE BAR AS SELECT id, amount FROM orders MAPPINGS (X = id, Y = amount);
```
