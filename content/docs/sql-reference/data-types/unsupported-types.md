---
title: "Types that are not available"
sidebar_label: "Unsupported types"
sidebar_position: 7
description: "Bool and Decimal are registered but not implemented; Tuple and parameterised Decimal are refused; every other type name is unknown. The exact errors, and what to use instead."
doc_type: reference
---

The types in [Data types](/docs/sql-reference/data-types) work, including `Nullable(T)`, `Array(T)` and `UUID`. Two
more names are registered in the type factory but raise an error when a column of that type is created: `Bool` and
`Decimal`. `Decimal(p, s)` and `Tuple(...)` are refused by the parser. Every other name is an unknown type. This page
shows the error for each and the closest type that does work.

## Registered but not implemented {#registered-but-not-implemented}

| Type | Error when used in `CREATE TABLE` | Use instead |
|---|---|---|
| `Bool` | `DataTypeBool is not yet implemented` | `UInt8` holding 0 or 1 |
| `Decimal` | `DataTypeDecimal is not yet implemented` | `Float64`, or an integer in the smallest unit (cents) |
| `Decimal(10, 2)` | `the column type Decimal(...) is not supported` | the same |
| `Tuple(...)` | `the column type Tuple(...) is not supported` | one column per element |

```sql error="DataTypeBool is not yet implemented"
CREATE DATABASE docs_unsupported;
USE docs_unsupported;
CREATE TABLE flags (active Bool);
```

```sql error="DataTypeDecimal is not yet implemented"
CREATE TABLE prices (amount Decimal);
```

```sql error="the column type Decimal(...) is not supported"
CREATE TABLE exact_prices (amount Decimal(10, 2));
```

```sql error="the column type Tuple(...) is not supported"
CREATE TABLE pairs (t Tuple(Int32, String));
```

## Supported, with a different storage than you may expect {#supported-with-different-storage}

- `UUID` is stored and returned as its 36-character text form.
- `Array(T)` is stored as JSON text in a `String` column (`DESCRIBE` shows `String`); see
  [ClickHouse compatibility](/docs/reference/clickhouse-compatibility#arrays) for the functions that read it.
- `AggregateFunction(f, T)` is stored as text state in a `String` column; `SimpleAggregateFunction(f, T)` is just `T`.

```sql
CREATE TABLE sessions (session_id UUID, tags Array(String));
INSERT INTO sessions VALUES ('61f0c404-5cb3-11e7-907b-a6006ad3dba0', ['a', 'b']);
DESCRIBE sessions;
```

```result
name        type
----------  ------
session_id  UUID
tags        String
(2 rows)
```

## Other names

Any other name fails with `get_data_type: unknown type '<name>'`. Type names are case-sensitive and there are no
aliases in `CREATE TABLE`, so the following are all unknown there:

- SQL-standard names: `Int`, `Integer`, `BigInt`, `SmallInt`, `TinyInt`, `Varchar`, `Text`, `Char`, `Double`, `Float`, `Real`,
  `Boolean`, `Timestamp`, `Numeric`
- lower-case spellings of the real types: `int32`, `uint8`, `string`
- types of other databases: `Enum8`, `Map`, `JSON`, `Int128`, `UInt128`, `DateTime64`, `Date32`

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
