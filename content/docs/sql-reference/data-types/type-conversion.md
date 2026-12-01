---
title: "Type conversion"
sidebar_label: "Type conversion"
sidebar_position: 8
description: "Implicit conversions on INSERT, in comparisons and in arithmetic, and the CAST expression: target types, rounding, and the checks it does and does not make."
doc_type: reference
---

A value changes type in four places: when it is stored by `INSERT`, when `INSERT ... SELECT` or `ALTER TABLE ... MODIFY COLUMN`
copies it, when an operator mixes two types, and when you ask for it with `CAST`. The rules differ, and only the first
three are checked strictly. There are no conversion functions: `toString`, `toInt64`, `toDate` and similar names do
not exist (the error is `Unknown function: toString`). `CAST` is the only explicit conversion.

## Conversion when a value is stored

### `INSERT ... VALUES`

The value is a single token converted to the column type. The rules for each type are on the type's page:
[integers](/docs/sql-reference/data-types/integers#what-insert--values-accepts),
[floats](/docs/sql-reference/data-types/floating-point), [strings](/docs/sql-reference/data-types/string) and
[dates](/docs/sql-reference/data-types/date-and-datetime#accepted-text). In short, text is parsed strictly, an
out-of-range or malformed value is an error, and nothing is rounded.

### `INSERT ... SELECT` and `ALTER TABLE ... MODIFY COLUMN`

Both convert every source value with one set of rules and refuse the whole statement when a single value does not fit
(all or nothing):

| Target | From a string | From a float | From an integer |
|---|---|---|---|
| `Int8` to `Int64`, `UInt8` to `UInt32` | whole number, surrounding whitespace allowed | only a whole value (`3.0` yes, `1.5` no) | range-checked |
| `UInt64` | whole number | whole and not negative | not negative |
| `Float32`, `Float64` | any number text | as is | as is |
| `String`, `FixedString` | as is | shortest text | decimal text |
| `Date`, `DateTime` | the accepted date text | refused | read as days or seconds since the epoch |

```sql
CREATE DATABASE docs_convert;
USE docs_convert;
CREATE TABLE raw (label String, ratio Float64, big Int64) ENGINE = Part;
INSERT INTO raw VALUES ('12', 3.0, 300), ('x', 1.5, 5), (' 7 ', 2.5, -1);
CREATE TABLE tiny (n Int8) ENGINE = Part;
INSERT INTO tiny SELECT label FROM raw WHERE label = '12';
INSERT INTO tiny SELECT ratio FROM raw WHERE ratio = 3.0;
INSERT INTO tiny SELECT label FROM raw WHERE label = ' 7 ';
SELECT n FROM tiny ORDER BY n;
```

```result
n
--
3
7
12
(3 rows)
```

The failures name the value and the type, or the range:

```sql error="cannot convert value 'x' to column type Int8"
INSERT INTO tiny SELECT label FROM raw WHERE label = 'x';
```

```sql error="cannot convert value '1.500000' to column type Int8"
INSERT INTO tiny SELECT ratio FROM raw WHERE ratio = 1.5;
```

```sql error="Value out of range for Int8: 300"
INSERT INTO tiny SELECT big FROM raw WHERE big = 300;
```

```sql error="cannot convert value '-1' to column type UInt64"
CREATE TABLE unsigned_only (n UInt64) ENGINE = Part;
INSERT INTO unsigned_only SELECT big FROM raw WHERE big = -1;
```

An `INSERT ... SELECT` must produce exactly as many columns as the target has (or as the column list names), otherwise it
fails with `INSERT ... SELECT column count mismatch: target has 2 columns, SELECT returns 1`.

`ALTER TABLE ... MODIFY COLUMN` rewrites the stored values with the same rules and fails with the same range message
(for example `Value out of range for Int8: 200` when narrowing a `UInt8` that holds 200).

## Conversion inside expressions

| Situation | Rule |
|---|---|
| integer with integer, `+ - * %` | integer, 64-bit signed |
| integer with float, `+ - * %` | float |
| `/` | always a float, even for two integers (`7 / 2` is `3.5`) |
| string with `+ - * / %` | error `Arithmetic requires numeric operands`, even `'1' + '2'` |
| number with string in `=`, `<`, `<>`... | no match: the comparison is neither true nor false, even for `<>` |
| `Date` or `DateTime` column with a string | the string is converted to the column's type; invalid text is an error |
| `AND`, `OR`, `NOT` | any value is a truth value: 0 is false, a non-zero number is true, a string is true when not empty, NULL is unknown |

```sql
SELECT 7 / 2 AS division, 7 % 2 AS remainder, 1 + 1.5 AS mixed, 1 = 1.0 AS int_vs_float, 1 = '1' AS number_vs_text, 'a' AND 1 AS text_as_truth;
```

```result
division  remainder  mixed  int_vs_float  number_vs_text  text_as_truth
--------  ---------  -----  ------------  --------------  -------------
3.5       1          2.5    1             0               1
(1 row)
```

```sql error="Arithmetic requires numeric operands"
SELECT '1' + '2' AS text_sum;
```

## CAST

```syntax
CAST(<expression> AS <type>)
```

The target name is case-insensitive (`CAST(x AS int64)` works, although `int64` is not a column type) and the keyword
`CAST` itself may be written in any case. The type is one word; there are no arguments (`CAST(x AS Decimal(10,2))` is a
syntax error).

| Target name | Converts to |
|---|---|
| `Int8` `Int16` `Int32` `Int64` `UInt8` `UInt16` `UInt32` `UInt64` | integer (see below) |
| `Float32`, `Float64` | float |
| `String`, `FixedString` | text |
| `Bool`, `Boolean` | 1 for a true value, 0 otherwise |
| `Date`, `DateTime` | validated text, otherwise the number unchanged |
| aliases: `TINYINT` `SMALLINT` `INT` `INTEGER` `BIGINT` | `Int8` `Int16` `Int32` `Int32` `Int64` |
| aliases: `REAL`, `FLOAT`, `DOUBLE`, `DECIMAL`, `NUMERIC` | `Float32`, `Float64`, `Float64`, `Float64`, `Float64` |
| aliases: `VARCHAR`, `TEXT`, `CHAR`, `TIMESTAMP` | `String`, `String`, `String`, `DateTime` |

`CAST(NULL AS type)` is NULL for every target.

### Casting to integers

A float is **rounded to the nearest integer, ties to even** (`CAST(2.5 AS INT)` is 2, `CAST(3.5 AS INT)` is 4,
`CAST(-0.5 AS INT)` is 0); it is not truncated. A string is read leniently: the leading digits are taken, and text with
none gives 0 (`CAST('12abc' AS Int32)` is 12, `CAST('abc' AS Int32)` is 0, `CAST('' AS Int32)` is 0). A float whose
magnitude is 9e18 or more, or NaN, fails with `CAST: value out of range for <type>`.

`CAST` does **not** check the range of the target type or change the sign of the number: `CAST(300 AS Int8)` is 300 and
`CAST(-1 AS UInt8)` is -1. The result is an ordinary 64-bit integer; the target only matters for how a value is stored
later.

```sql
SELECT CAST(2.5 AS INT) AS half_even, CAST(3.5 AS BIGINT) AS rounded_up, CAST('12abc' AS Int32) AS leading_digits, CAST('abc' AS Int32) AS no_digits, CAST(300 AS Int8) AS unchecked;
```

```result
half_even  rounded_up  leading_digits  no_digits  unchecked
---------  ----------  --------------  ---------  ---------
2          4           12              0          300
(1 row)
```

### Casting to floats and strings

`CAST('1.5' AS Float64)` is 1.5 and unparsable text gives 0, not an error. Casting to `String` writes integers in
decimal, floats in the shortest round-trip form (`1e+20`), a `Date` as `YYYY-MM-DD` and a `DateTime` as
`YYYY-MM-DD HH:MM:SS`.

```sql
CREATE TABLE stamps (day Date, moment DateTime);
INSERT INTO stamps VALUES ('2024-01-15', '2024-01-15 10:30:00');
SELECT CAST(1.5 AS String) AS float_text, CAST(day AS String) AS day_text, CAST(moment AS String) AS moment_text, CAST(day AS Int32) AS day_number FROM stamps;
```

```result
float_text  day_text    moment_text          day_number
----------  ----------  -------------------  ----------
1.5         2024-01-15  2024-01-15 10:30:00  19737
(1 row)
```

### Casting to Date and DateTime

A string is validated with the same rules as `INSERT` and an invalid one is an error. A valid string becomes the
**stored number** (days or seconds since 1970-01-01), not a formatted date: `CAST('2024-01-15' AS Date)` returns `19737`.
A number is passed through untouched. Use the cast inside a comparison, where the other side is a date column:

```sql
SELECT CAST('2024-01-15' AS Date) AS as_number, CAST('2024-01-15 10:30:00' AS DateTime) AS moment_seconds;
```

```result
as_number  moment_seconds
---------  --------------
19737      1705314600
(1 row)
```

```sql
SELECT day FROM stamps WHERE day = CAST('2024-01-15' AS Date);
```

```result
day
----------
2024-01-15
(1 row)
```

## Errors

```sql error="CAST: unknown target type 'Foo'"
SELECT CAST(1 AS Foo);
```

```sql error="CAST: unknown target type 'UUID'"
SELECT CAST(1 AS UUID);
```

```sql error="CAST: invalid Date value: 2024-13-01"
SELECT CAST('2024-13-01' AS Date);
```

```sql error="CAST: invalid DateTime value: 2024-01-15"
SELECT CAST('2024-01-15' AS DateTime);
```

```sql error="CAST: value out of range for Int64"
SELECT CAST(1e30 AS Int64);
```

```sql error="expected AS in CAST"
SELECT CAST(1);
```

`Array` as a target is a syntax error (`expected a type name after AS in CAST`), because `ARRAY` is a reserved word.

## See also

- [Data types](/docs/sql-reference/data-types)
- [Comparison operators](/docs/sql-reference/operators-and-expressions)
- [Arithmetic operators](/docs/sql-reference/operators-and-expressions)
