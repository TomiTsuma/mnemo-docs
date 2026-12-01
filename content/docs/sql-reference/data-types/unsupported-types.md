---
title: "Types that are not available"
sidebar_label: "Unsupported types"
sidebar_position: 7
description: "Array, UUID, Bool and Decimal are registered but not implemented; every other type name is unknown. The exact errors, and what to use instead."
doc_type: reference
---

Fourteen column types work (see [Data types](/docs/sql-reference/data-types)). Four more names are registered in the
type factory but raise an error when a column of that type is created: `Array`, `UUID`, `Bool` and `Decimal`. Every
other name is an unknown type. This page shows the error for each and the closest type that does work.

## Registered but not implemented

| Type | Error when used in `CREATE TABLE` | Use instead |
|---|---|---|
| `Bool` | `DataTypeBool is not yet implemented` | `UInt8` holding 0 or 1 |
| `UUID` | `DataTypeUUID is not yet implemented` | `String` holding the text form |
| `Decimal` | `DataTypeDecimal is not yet implemented` | `Float64`, or an integer in the smallest unit (cents) |
| `Array` | `Parser: column 'a' has no type` | none |

```sql error="DataTypeBool is not yet implemented"
CREATE DATABASE docs_unsupported;
USE docs_unsupported;
CREATE TABLE flags (active Bool);
```

```sql error="DataTypeUUID is not yet implemented"
CREATE TABLE sessions (session_id UUID);
```

```sql error="DataTypeDecimal is not yet implemented"
CREATE TABLE prices (amount Decimal);
```

`Array` never reaches the type factory: `ARRAY` is a reserved word in the lexer, so the parser sees a column name
followed by a keyword instead of a type and stops there, with or without an element type:

```sql error="column 'a' has no type"
CREATE TABLE lists (a Array(Int32));
```

`Decimal(10, 2)` fails earlier still, with `column '(' has no type`, because a type name cannot take arguments.

## Other names

Any other name fails with `get_data_type: unknown type '<name>'`. Type names are case-sensitive and there are no
aliases in `CREATE TABLE`, so the following are all unknown there:

- SQL-standard names: `Int`, `Integer`, `BigInt`, `SmallInt`, `TinyInt`, `Varchar`, `Text`, `Char`, `Double`, `Float`, `Real`,
  `Boolean`, `Timestamp`, `Numeric`
- lower-case spellings of the real types: `int32`, `uint8`, `string`
- types of other databases: `Nullable`, `Enum8`, `Tuple`, `Map`, `JSON`, `Int128`, `UInt128`, `DateTime64`, `Date32`

```sql error="get_data_type: unknown type 'Int'"
CREATE TABLE counters (n Int);
```

```sql error="get_data_type: unknown type 'int32'"
CREATE TABLE lower (n int32);
```

The standard spellings **are** accepted as the target of a `CAST` expression, which maps them to the real types; see
[Type conversion](/docs/sql-reference/data-types/type-conversion#cast).

## Boolean values without a Bool type

The literals `TRUE` and `FALSE` exist and are the integers 1 and 0 (`SELECT TRUE` returns `1`). Comparison and logical
operators return 1 or 0. To store a flag, use `UInt8` and insert `0` or `1`; a quoted `'true'` is not accepted by an
integer column.

```sql
CREATE TABLE feature_flags (name String, enabled UInt8);
INSERT INTO feature_flags VALUES ('beta', 1), ('legacy', 0);
SELECT name FROM feature_flags WHERE enabled = TRUE;
```

```result
name
----
beta
(1 row)
```

## See also

- [Integer types](/docs/sql-reference/data-types/integers)
- [Floating-point types](/docs/sql-reference/data-types/floating-point)
- [Keywords](/docs/sql-reference/syntax/lexical-rules#lexical)
