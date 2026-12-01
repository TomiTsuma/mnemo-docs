---
title: "Data types"
sidebar_label: "Data types"
sidebar_position: 2
description: "The fourteen column types Mnemosyne supports, the four that are registered but not implemented, and how types appear in DESCRIBE."
doc_type: overview
---

Every column has one of fourteen types. They are fixed-width integers, two floating-point types, a string type, and two
date types. There is no `Nullable`, `Bool`, `Decimal`, `UUID` or `Array`, and a column cannot declare a default or a
constraint.

## The types

| Type | Storage | Range or format | Page |
|---|---|---|---|
| `Int8`, `Int16`, `Int32`, `Int64` | 1, 2, 4, 8 bytes | signed two's complement | [Integers](/docs/sql-reference/data-types/integers) |
| `UInt8`, `UInt16`, `UInt32`, `UInt64` | 1, 2, 4, 8 bytes | 0 to 2^n - 1 | [Integers](/docs/sql-reference/data-types/integers) |
| `Float32`, `Float64` | 4, 8 bytes | IEEE 754 single and double | [Floating point](/docs/sql-reference/data-types/floating-point) |
| `String` | variable | UTF-8 text, any length | [String](/docs/sql-reference/data-types/string) |
| `FixedString` | variable | a `String` with no width | [String](/docs/sql-reference/data-types/string#fixedstring) |
| `Date` | 4 bytes | days, years 0001 to 9999 | [Date and DateTime](/docs/sql-reference/data-types/date-and-datetime) |
| `DateTime` | 8 bytes | UTC seconds, years 0001 to 9999 | [Date and DateTime](/docs/sql-reference/data-types/date-and-datetime) |

Not available: `Array`, `UUID`, `Bool`, `Decimal` (registered, raise an error) and every other name. See
[Types that are not available](/docs/sql-reference/data-types/unsupported-types).

## Type names {#type-names}

A type name is one word and is **case-sensitive**: `Int32` and `Float64` work, `int32` and `INT32` do not. A name takes no
arguments, so `FixedString(10)`, `Decimal(10, 2)` and `Nullable(Int32)` are syntax errors. Standard SQL spellings such
as `INT`, `VARCHAR` and `DOUBLE` are not column types, though `CAST` understands them.

```sql
CREATE DATABASE docs_types;
USE docs_types;
CREATE TABLE every_type (
  i8 Int8, u8 UInt8, i16 Int16, u16 UInt16, i32 Int32, u32 UInt32, i64 Int64, u64 UInt64,
  f32 Float32, f64 Float64, s String, fs FixedString, d Date, dt DateTime
);
DESCRIBE every_type;
```

```result
name  type
----  --------------
i8    Int8
u8    UInt8
i16   Int16
u16   UInt16
i32   Int32
u32   UInt32
i64   Int64
u64   UInt64
f32   Float32
f64   Float64
s     String
fs    FixedString(0)
d     Date
dt    DateTime
(14 rows)
```

`DESCRIBE` lists `name` and `type` for each column. `FixedString` shows as `FixedString(0)`. `SHOW CREATE TABLE` prints
the same type names, and the default `ENGINE = File` clause when the table was created without an engine:

```sql
SHOW CREATE TABLE every_type;
```

```result
statement
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
CREATE TABLE every_type (i8 Int8, u8 UInt8, i16 Int16, u16 UInt16, i32 Int32, u32 UInt32, i64 Int64, u64 UInt64, f32 Float32, f64 Float64, s String, fs FixedString(0), d Date, dt DateTime) ENGINE = File
(1 row)
```

:::note[FixedString and ENGINE = Part]
A table with a `FixedString` column cannot be created with `ENGINE = Part`: the statement fails with
`get_data_type: unknown type 'FixedString(0)'`, and the failed statement leaves part of the table on disk: a later
`CREATE TABLE` with the same name then fails with `Part table '<name>': manifest version 1 was already committed by
another writer`. Use `String`, or another engine, for such a column.
:::

## Values, NULL and defaults

A column cannot hold NULL, and an omitted column reads as the zero value of its type (`0`, the empty string, or the
epoch). See [NULL and default values](/docs/sql-reference/data-types/nulls-and-defaults).

## Comparison across types

- Two numbers of any numeric types compare by value (`1 = 1.0` is true).
- A number and a string never match, in `=`, `<>` or the ordering operators.
- A `Date` or `DateTime` column compared with a string reads the string as a date of that type.

See [Comparison operators](/docs/sql-reference/operators-and-expressions) and
[Type conversion](/docs/sql-reference/data-types/type-conversion).

## In this section

- [Integer types](/docs/sql-reference/data-types/integers)
- [Floating-point types](/docs/sql-reference/data-types/floating-point)
- [String and FixedString](/docs/sql-reference/data-types/string)
- [Date and DateTime](/docs/sql-reference/data-types/date-and-datetime)
- [NULL and default values](/docs/sql-reference/data-types/nulls-and-defaults)
- [Types that are not available](/docs/sql-reference/data-types/unsupported-types)
- [Type conversion](/docs/sql-reference/data-types/type-conversion)
