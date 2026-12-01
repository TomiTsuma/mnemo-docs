---
title: "Data quality rules"
sidebar_position: 2
description: "Declare checks on a table, run them, and decide whether a failure warns or fails."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE DATA_QUALITY_RULE [IF NOT EXISTS] <rule> ON <table>
    { UNIQUE <column>
    | RANGE <column> [MIN <number>] [MAX <number>]
    | EXPRESSION '<boolean expression>'
    | MIN_ROWS <n> }
    [ACTION {WARN | FAIL}]

RUN DATA_QUALITY_RULE <rule>
SHOW DATA_QUALITY_RULES
DESCRIBE DATA_QUALITY_RULE <rule>
DROP DATA_QUALITY_RULE [IF EXISTS] <rule>
```

| Kind | The rule fails when |
|---|---|
| `UNIQUE` | a value of the column appears more than once |
| `RANGE` | a value is below `MIN` or above `MAX` (at least one bound is required) |
| `EXPRESSION` | a row does not satisfy the expression |
| `MIN_ROWS` | the table holds fewer rows than `n` |

## Example {#example}

```sql
CREATE DATABASE docs_dq;
USE docs_dq;
CREATE TABLE orders (id Int64, total Float64) ENGINE = Memory;
INSERT INTO orders VALUES (1, 10), (2, -3), (2, 40);
CREATE DATA_QUALITY_RULE unique_id ON orders UNIQUE id ACTION WARN;
CREATE DATA_QUALITY_RULE total_positive ON orders RANGE total MIN 0 ACTION FAIL;
RUN DATA_QUALITY_RULE unique_id;
```

```result
rule       table   check   action  status  violations  message
---------  ------  ------  ------  ------  ----------  ----------------------------------------
unique_id  orders  UNIQUE  WARN    WARNED  2           2 rows share a id value with another row
(1 row)
```

```sql
SHOW DATA_QUALITY_RULES;
```

```result
name            table   check   column  expression  action  min  max  min_rows  last_status  last_violations  last_message
--------------  ------  ------  ------  ----------  ------  ---  ---  --------  -----------  ---------------  ----------------------------------------
total_positive  orders  RANGE   total               FAIL    0         0         NOT_RUN      0
unique_id       orders  UNIQUE  id                  WARN              0         WARNED       2                2 rows share a id value with another row
(2 rows)
```

## Errors {#errors}

A range whose `MIN` is above its `MAX` is rejected:

```sql error
CREATE DATA_QUALITY_RULE bad ON orders RANGE total MIN 5 MAX 1;
```

```result
Error: Exception: RANGE MIN must not be greater than MAX
```
