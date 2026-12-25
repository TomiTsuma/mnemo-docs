---
title: "Conditional functions"
sidebar_label: "Conditional"
sidebar_position: 60
description: "IF, COALESCE, IFNULL and NULLIF, plus CASE: argument rules, lazy evaluation, truthiness and exact errors."
doc_type: reference
---

The conditional functions are `if`, `coalesce`, `ifnull` and `nullif`. The `CASE` expression is an operator, not a function; it is described in [operators and expressions](/docs/sql-reference/operators-and-expressions) and its behaviour is summarised [at the end of this page](#case). Names are case-insensitive. The same functions are discussed from the point of view of `NULL` in [null handling](/docs/sql-reference/functions).

## if {#if}

```syntax
if(condition, then_value, else_value)
```

Returns `then_value` when `condition` is true and `else_value` otherwise. Exactly three arguments are required.

**Truthiness.** A number is true when it is not zero. A string is true when it is not empty (`if('x', ...)` takes the `then` branch, `if('', ...)` the `else` branch, and so is the text `'0'`, which is non-empty). `NULL` is false.

**Lazy.** Only the chosen branch is evaluated, so `if(1 = 1, 1, 1 / 0)` never touches the second branch. The branches may have different types (`if(1 > 0, 'a', 5)` returns `'a'`).

```sql
SELECT if(1 > 0, 'yes', 'no') AS true_branch, if(NULL, 'yes', 'no') AS null_is_false,
       if(0, 1, 2) AS zero_is_false, if('', 'yes', 'no') AS empty_string_is_false,
       if('x', 'yes', 'no') AS text_is_true, if(1 = 1, 1, 1 / 0) AS lazy_else;
```

```result
true_branch  null_is_false  zero_is_false  empty_string_is_false  text_is_true  lazy_else
-----------  -------------  -------------  ---------------------  ------------  ---------
yes          no             2              no                     yes           1
(1 row)
```

```sql error="IF expects 3 arguments (condition, then, else)"
SELECT if(1, 2) AS r;
```

## coalesce {#coalesce}

```syntax
coalesce(x1 [, x2, ...])
```

Returns the first argument that is not `NULL`, or `NULL` if there is none. Any number of arguments is accepted, including none (`coalesce()` is `NULL`). Arguments are evaluated left to right and evaluation stops at the first non-`NULL`, so later arguments that would raise an error are never evaluated. Types are not unified: `coalesce(NULL, 'a')` is text and `coalesce(1, 'a')` is the number `1`.

```sql
SELECT coalesce(NULL, NULL, 3) AS third, coalesce(NULL, NULL) AS none_left, coalesce(NULL, 'a') AS text,
       coalesce(NULL, 1, 1 / 0) AS stops_early, coalesce() AS no_arguments;
```

```result
third  none_left  text  stops_early  no_arguments
-----  ---------  ----  -----------  ------------
3      NULL       a     1            NULL
(1 row)
```

## multiIf {#multiif}

```syntax
multiIf(cond1, value1 [, cond2, value2, ...], else)
```

Returns the value that follows the first condition that is true, or `else` when none is. It needs condition and value pairs and a final `else`, so at least three arguments and always an odd number; anything else is an error. Branches are evaluated lazily: once a condition is true, later conditions and values are not evaluated. It is the flat form of a chain of `CASE WHEN`.

```sql
SELECT multiIf(5 > 10, 'big', 5 > 3, 'medium', 'small') AS size,
       multiIf(1 = 1, 'first', 1 / 0, 'never evaluated', 'none') AS lazy;
```

```result
size    lazy
------  -----
medium  first
(1 row)
```

## ifnull {#ifnull}

```syntax
ifnull(x, default)
```

Identical to [`coalesce`](#coalesce): it accepts any number of arguments and returns the first non-`NULL` one. The count is **not** limited to two, so `ifnull(1, 2, 3)` is `1`.

```sql
SELECT ifnull(NULL, 5) AS replaced, ifnull(1, 2) AS kept, ifnull(1, 2, 3) AS three_arguments,
       ifnull(NULL, NULL) AS both_null;
```

```result
replaced  kept  three_arguments  both_null
--------  ----  ---------------  ---------
5         1     1                NULL
(1 row)
```

## nullif {#nullif}

```syntax
nullif(a, b)
```

Returns `NULL` when `a` equals `b`, otherwise `a`. Exactly two arguments.

- If either argument is `NULL`, the result is `a` (`nullif(1, NULL)` is `1`, `nullif(NULL, 1)` is `NULL`).
- If both are numbers they are compared as numbers, so `1` and `1.0` are equal.
- Otherwise both are converted to text and compared as text, case-sensitively, so `nullif('1', 1)` is `NULL` but `nullif('a', 'A')` is `'a'`.

The usual use is to turn a sentinel value into `NULL`, for example to keep zeros out of an average.

```sql
SELECT nullif(1, 1) AS equal, nullif(1, 2) AS different, nullif(1, 1.0) AS numeric_equal,
       nullif('1', 1) AS text_equal, nullif('a', 'A') AS case_sensitive, nullif(1, NULL) AS null_second;
```

```result
equal  different  numeric_equal  text_equal  case_sensitive  null_second
-----  ---------  -------------  ----------  --------------  -----------
NULL   1          NULL           NULL        a               1
(1 row)
```

```sql
CREATE DATABASE docs_cond;
USE docs_cond;
CREATE TABLE readings (id Int64, g String, v Int64);
INSERT INTO readings VALUES (1, 'a', 10), (2, 'a', 0), (3, 'b', 30), (4, 'b', 50);
SELECT g, avg(v) AS avg_with_zeros, avg(nullif(v, 0)) AS avg_without_zeros FROM readings GROUP BY g ORDER BY g;
```

```result
g  avg_with_zeros  avg_without_zeros
-  --------------  -----------------
a  5               10
b  40              40
(2 rows)
```

```sql error="NULLIF: expects 2 argument(s), got 1"
SELECT nullif(1) AS r;
```

## CASE {#case}

`CASE` is a syntax form, not a function, so it has no entry in the A to Z index. Both forms work and a `CASE` with no matching branch and no `ELSE` is `NULL`:

```sql
SELECT CASE WHEN 1 = 1 THEN 'a' ELSE 'b' END AS searched,
       CASE 2 WHEN 1 THEN 'one' WHEN 2 THEN 'two' END AS simple,
       CASE WHEN 1 = 2 THEN 'a' END AS no_match;
```

```result
searched  simple  no_match
--------  ------  --------
a         two     NULL
(1 row)
```

## Conditional logic inside aggregates

`if` and `CASE` are the way to count or sum selectively, because there is no `countIf` or `sumIf` (see the [unsupported list](/docs/sql-reference/functions)). `CASE` without `ELSE` yields `NULL`, which the aggregates skip:

```sql
SELECT g, sum(if(v > 15, 1, 0)) AS large_values, count(CASE WHEN v > 15 THEN 1 END) AS same_with_case,
       sum(CASE WHEN v > 15 THEN v END) AS large_total
FROM readings GROUP BY g ORDER BY g;
```

```result
g  large_values  same_with_case  large_total
-  ------------  --------------  -----------
a  0             0               NULL
b  2             2               80
(2 rows)
```

## See also

- [Functions overview and A to Z index](/docs/sql-reference/functions)
- [Null handling](/docs/sql-reference/functions)
- [Operators and expressions](/docs/sql-reference/operators-and-expressions)
