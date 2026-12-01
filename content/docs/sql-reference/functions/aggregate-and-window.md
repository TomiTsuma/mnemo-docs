---
title: "Aggregate and window functions"
sidebar_position: 8
description: "count, sum, avg, min, max and the functions used with OVER."
doc_type: reference
---

## Aggregates {#aggregate}

| Function | Result |
|---|---|
| `COUNT(*)`, `COUNT(x)`, `COUNT(DISTINCT x)` | Number of rows or values |
| `SUM(x)` | Total. Integer sums are exact up to the unsigned 64-bit range, beyond it a floating-point value |
| `AVG(x)` | Mean |
| `MIN(x)`, `MAX(x)` | Smallest and largest value |

```sql
CREATE DATABASE docs_agg;
USE docs_agg;
CREATE TABLE s (g String, x Int64) ENGINE = Memory;
INSERT INTO s VALUES ('a', 1), ('a', 3), ('b', 3);
SELECT g, COUNT(*) AS n, COUNT(DISTINCT x) AS d, SUM(x) AS total, AVG(x) AS mean, MIN(x) AS lo, MAX(x) AS hi FROM s GROUP BY g ORDER BY g;
```

```result
g  n  d  total  mean  lo  hi
-  -  -  -----  ----  --  --
a  2  2  4      2     1   3
b  1  1  3      3     3   3
(2 rows)
```

Over no rows:

```sql
SELECT COUNT(*) AS n, SUM(x) AS total, MIN(x) AS lo FROM s WHERE x > 100;
```

```result
n  total  lo
-  -----  ----
0  NULL   NULL
(1 row)
```

## Window functions {#window}

Use them with `OVER`, described in [the window clause](/docs/sql-reference/statements/select/window-clause).

```sql
SELECT g, x,
    ROW_NUMBER() OVER (PARTITION BY g ORDER BY x) AS rn,
    SUM(x) OVER (PARTITION BY g ORDER BY x) AS running
FROM s ORDER BY g, x;
```

```result
g  x  rn  running
-  -  --  -------
a  1  1   1
a  3  2   4
b  3  1   3
(3 rows)
```
