---
title: "Floating-point types"
sidebar_label: "Floating point"
sidebar_position: 3
description: "Float32 and Float64: storage, precision, how values are printed, and what happens with infinity, NaN and overflow."
doc_type: reference
---

`Float32` is an IEEE 754 single-precision number (4 bytes) and `Float64` a double-precision number (8 bytes). The names
are case-sensitive; `Float`, `Double` and `Real` are not column types (they are accepted only as target names of
[`CAST`](/docs/sql-reference/data-types/type-conversion#cast)).

| Type | Bytes | Significant digits | Largest finite value |
|---|---|---|---|
| `Float32` | 4 | about 7 | 3.4028235e+38 |
| `Float64` | 8 | about 15 to 17 | 1.7976931348623157e+308 |

## Examples

A `Float32` column keeps only what a 4-byte float can hold, while a `Float64` column keeps the double:

```sql
CREATE DATABASE docs_float;
USE docs_float;
CREATE TABLE readings (id Int32, single Float32, double Float64);
INSERT INTO readings VALUES (1, 0.1, 0.1), (2, 16777217, 16777217), (3, 3.14159265358979, 3.14159265358979), (4, 1e20, 1e20);
SELECT id, single, double FROM readings ORDER BY id;
```

```result
id  single     double
--  ---------  ----------------
1   0.1        0.1
2   16777216   16777217
3   3.1415927  3.14159265358979
4   1e+20      1e+20
(4 rows)
```

`Float32` values are widened to `Float64` for arithmetic and comparison, so a stored `0.1` is not equal to the
literal `0.1`:

```sql
SELECT id, single * 1 AS widened, single = 0.1 AS equals_literal, double = 0.1 AS double_equals FROM readings WHERE id = 1;
```

```result
id  widened              equals_literal  double_equals
--  -------------------  --------------  -------------
1   0.10000000149011612  0               1
(1 row)
```

Decimal fractions are binary approximations, as in every IEEE 754 system:

```sql
SELECT 0.1 + 0.2 AS sum, 0.1 + 0.2 = 0.3 AS equal;
```

```result
sum                  equal
-------------------  -----
0.30000000000000004  0
(1 row)
```

## Behaviour

### Printing

Values are printed with the shortest text that reads back as the same number (`0.1`, `3.14159265358979`). A `Float32`
is shortened as a single (`3.1415927`) and a `Float64` as a double. Very large and very small magnitudes use an
exponent: `1e+20`, `1e-07`. A whole `Float64` below 1e16 prints without a fraction (`15`, not `15.0`).

### Infinity and NaN print as `NULL`

The server has no NULL for stored column values (see [NULL and default values](/docs/sql-reference/data-types/nulls-and-defaults)),
but a float can still be infinite or not-a-number: the result of an overflowing expression, division by zero, or an
`INSERT` of the text `'inf'` or `'nan'`. Those values are returned to the client as `NULL` (JSON `null`). They are
**not** SQL NULLs: `IS NULL` is false for them, and they compare as ordinary floats (infinity is greater than every
finite number).

```sql
SELECT 1e308 * 10 AS overflow, 1 / 0 AS divided, (1 / 0) IS NULL AS is_sql_null, 1 / 0 > 1 AS bigger;
```

```result
overflow  divided  is_sql_null  bigger
--------  -------  -----------  ------
NULL      NULL     0            1
(1 row)
```

```sql
CREATE TABLE odd (label String, x Float64);
INSERT INTO odd VALUES ('infinity', 'inf'), ('not a number', 'nan'), ('one', 1);
SELECT label, x, x IS NULL AS is_sql_null FROM odd ORDER BY label;
```

```result
label         x     is_sql_null
------------  ----  -----------
infinity      NULL  0
not a number  NULL  0
one           1     0
(3 rows)
```

### Overflow and underflow on `INSERT`

`INSERT ... VALUES` parses the number as a `Float64`. A value outside the `Float64` range (`1e309`) or one that
underflows to zero or to a subnormal (`1e-400`, `5e-324`) is refused with `Invalid Float64 value: '<text>'`
(`Float32` columns report `Invalid Float32 value`). A value that fits a `Float64` but not a `Float32` is **not**
refused: `1e39` in a `Float32` column becomes infinity and prints as `NULL`.

```sql error="Invalid Float64 value: '1e400'"
CREATE TABLE ranges (x Float64);
INSERT INTO ranges VALUES (1e400);
```

### Integers in a float column

A whole number inserted into a float column is converted (`16777217` in a `Float32` column reads back as `16777216`,
the nearest single-precision value). Quoted numbers such as `'1.5'` are accepted; text that is not a number is refused
with `Invalid Float64 value`.

### Literals

`1.5`, `.5`, `1e3`, `1.5E-2` and `2.5e+3` are floating-point literals; an integer with an exponent (`1e3`) is a float.
A literal that overflows a `Float64` in a query (`SELECT 1e400`) fails with the message `Error: stod`.

```sql error="stod"
SELECT 1e400 AS too_big;
```

## See also

- [Integer types](/docs/sql-reference/data-types/integers)
- [Arithmetic operators](/docs/sql-reference/operators-and-expressions)
- [Type conversion](/docs/sql-reference/data-types/type-conversion)
