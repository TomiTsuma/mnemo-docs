---
title: "Metrics, KPIs and alerts"
sidebar_position: 1
description: "Store an aggregate as a metric, compare it with a target as a KPI, and raise an alert when the target is missed."
doc_type: reference
---

## Metrics {#metrics}

```syntax
CREATE METRIC [IF NOT EXISTS] <metric> AS <aggregate expression> FROM <table> [WHERE <condition>]
SELECT METRIC <metric>
SHOW METRICS | DESCRIBE METRIC <metric> | DROP METRIC [IF EXISTS] <metric>
```

The expression must be an aggregate, and every column it and the `WHERE` clause name must exist; this is checked
when the metric is created. A metric remembers its database and is evaluated there. `DROP TABLE` on the source is
refused while a metric reads it.

```sql
CREATE DATABASE docs_di;
USE docs_di;
CREATE TABLE subscriptions (id Int64, plan String, amount Float64, state String) ENGINE = Part;
INSERT INTO subscriptions VALUES (1, 'pro', 200, 'active'), (2, 'pro', 150, 'active'), (3, 'free', 0, 'cancelled');
CREATE METRIC mrr AS SUM(amount) FROM subscriptions WHERE state = 'active';
SELECT METRIC mrr;
```

```result
mrr
---
350
(1 row)
```

```sql error
CREATE METRIC bad AS SUM(amount) FROM no_such_table;
```

```result
Error: Exception: Metric source must be an existing table or view: no_such_table
```

```sql error
DROP TABLE subscriptions;
```

```result
Error: Exception: Cannot drop table subscriptions: metric mrr reads it. Drop the metric first.
```

## KPIs {#kpis}

```syntax
CREATE KPI [IF NOT EXISTS] <kpi> ON <metric> TARGET <number> [DIRECTION {ABOVE | BELOW}]
SELECT KPI <kpi>
SHOW KPIS | DESCRIBE KPI <kpi> | DROP KPI [IF EXISTS] <kpi>
SHOW KPI HISTORY [<kpi>] [LIMIT <n>]
```

`DIRECTION` says which side of the target is good.

```sql
CREATE KPI mrr_goal ON mrr TARGET 300 DIRECTION ABOVE;
CREATE KPI mrr_cap ON mrr TARGET 300 DIRECTION BELOW;
SELECT KPI mrr_goal;
```

```result
kpi       metric  value  target  direction  met
--------  ------  -----  ------  ---------  ---
mrr_goal  mrr     350    300     ABOVE      1
(1 row)
```

```sql
SELECT KPI mrr_cap;
```

```result
kpi      metric  value  target  direction  met
-------  ------  -----  ------  ---------  ---
mrr_cap  mrr     350    300     BELOW      0
(1 row)
```

## Alerts {#alerts}

```syntax
CREATE ALERT [IF NOT EXISTS] <alert> ON <kpi> [MESSAGE '<text>'] [EVERY <n> SECOND] [NOTIFY '<channel>']
ALTER ALERT <alert> SET EVERY = <seconds>, CHANNEL = '<channel>'
SELECT ALERT <alert>
SHOW ALERTS | DESCRIBE ALERT <alert> | DROP ALERT [IF EXISTS] <alert>
SHOW ALERT HISTORY [FOR <alert>]
```

`SELECT ALERT` evaluates the KPI now. With `EVERY`, a background scheduler evaluates it on that interval and
records firings in the history.

```sql
CREATE ALERT mrr_over_cap ON mrr_cap MESSAGE 'MRR over cap';
SELECT ALERT mrr_over_cap;
```

```result
alert         kpi      firing  value  target  message
------------  -------  ------  -----  ------  ------------
mrr_over_cap  mrr_cap  1       350    300     MRR over cap
(1 row)
```
