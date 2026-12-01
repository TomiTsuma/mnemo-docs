---
title: "Integer types"
sidebar_label: "Integers"
sidebar_position: 2
description: "Int8 to Int64 and UInt8 to UInt64: ranges, storage, what INSERT accepts and what happens at the edges."
doc_type: reference
---

Mnemosyne has eight fixed-width integer types: four signed (`Int8`, `Int16`, `Int32`, `Int64`) and four unsigned
(`UInt8`, `UInt16`, `UInt32`, `UInt64`). The name is case-sensitive: `Int32` works, `int32`, `INT32` and `Int` do not
(see [Type names](/docs/sql-reference/data-types#type-names)).

## Ranges

| Type | Bytes | Minimum | Maximum |
|---|---|---|---|
| `Int8` | 1 | -128 | 127 |
| `UInt8` | 1 | 0 | 255 |
| `Int16` | 2 | -32768 | 32767 |
| `UInt16` | 2 | 0 | 65535 |
| `Int32` | 4 | -2147483648 | 2147483647 |
| `UInt32` | 4 | 0 | 4294967295 |
| `Int64` | 8 | -9223372036854775808 | 9223372036854775807 |
| `UInt64` | 8 | 0 | 18446744073709551615 |

## Examples

Both ends of every range store and read back exactly:

```sql
CREATE DATABASE docs_int;
USE docs_int;
CREATE TABLE limits (i8 Int8, u8 UInt8, i16 Int16, u16 UInt16, i32 Int32, u32 UInt32, i64 Int64, u64 UInt64);
INSERT INTO limits VALUES (-128, 0, -32768, 0, -2147483648, 0, -9223372036854775808, 0);
INSERT INTO limits VALUES (127, 255, 32767, 65535, 2147483647, 4294967295, 9223372036854775807, 18446744073709551615);
SELECT * FROM limits ORDER BY i8;
```

```result
i8    u8   i16     u16    i32          u32         i64                   u64
----  ---  ------  -----  -----------  ----------  --------------------  --------------------
-128  0    -32768  0      -2147483648  0           -9223372036854775808  0
127   255  32767   65535  2147483647   4294967295  9223372036854775807   18446744073709551615
(2 rows)
```

A number written as a quoted string is accepted, and so is one with leading whitespace:

```sql
CREATE TABLE counters (n Int32);
INSERT INTO counters VALUES ('12'), (' 7'), (-5);
SELECT n FROM counters ORDER BY n;
```

```result
n
--
-5
7
12
(3 rows)
```

## Behaviour

### What `INSERT ... VALUES` accepts

`INSERT ... VALUES` does not evaluate expressions: each value is a single token (a number, optionally preceded by one
`-`, or a quoted string). The server converts that token to the column type.

- A value outside the range of the type is refused with `Value out of range for <type>: <value>`.
- A value that is not a whole decimal number is refused with `Invalid <type> value: '<value>'`. That covers `4.0`,
  `1e2`, `'12abc'`, `''`, `true` and `NULL`. A number with a fractional part is never rounded.
- Trailing whitespace is refused (`'12 '`), leading whitespace is accepted (`' 12'`).
- `0x10` and a leading `+` are not part of the number syntax (see [Literals](/docs/sql-reference/syntax/lexical-rules#lexical)).
- For `Int64` and `UInt64` a value beyond the 64-bit range is refused as `Invalid Int64 value` or
  `Invalid UInt64 value` (the range check message is used for the narrower types). A negative value for `UInt64` is
  `Value out of range for UInt64: -1`.

```sql error="Value out of range for Int8: 128"
CREATE TABLE tiny (n Int8);
INSERT INTO tiny VALUES (128);
```

```sql error="Invalid Int32 value: '4.0'"
CREATE TABLE whole (n Int32);
INSERT INTO whole VALUES (4.0);
```

```sql error="Value out of range for UInt64: -1"
CREATE TABLE big_unsigned (n UInt64);
INSERT INTO big_unsigned VALUES (-1);
```

```sql error="Invalid UInt64 value: '18446744073709551616'"
CREATE TABLE past_the_end (n UInt64);
INSERT INTO past_the_end VALUES (18446744073709551616);
```

A failed `INSERT` stores nothing: the block is built in full before anything is written.

### Conversion by `INSERT ... SELECT` and `ALTER TABLE ... MODIFY COLUMN`

`INSERT ... SELECT` and `ALTER TABLE ... MODIFY COLUMN` convert every source value to the target type with the same
range check, and refuse the whole statement if one value does not fit. Text such as `'12'` or `' 7 '` (surrounding
whitespace allowed here) converts; text that is not a number does not. A float converts only when it is a whole
number. See [Type conversion](/docs/sql-reference/data-types/type-conversion) for the exact messages.

### Arithmetic ignores the column width

Inside an expression every integer is a signed 64-bit value, whatever its column type. `i32 + i32` does not overflow
at 2147483647, and the result is not narrowed back to `Int32`:

```sql
CREATE TABLE widths (small UInt8, mid Int32);
INSERT INTO widths VALUES (200, 2147483647);
SELECT small + small AS doubled, mid + mid AS mid_sum, small - 201 AS below_zero FROM widths;
```

```result
doubled  mid_sum     below_zero
-------  ----------  ----------
400      4294967294  -1
(1 row)
```

The 64-bit arithmetic wraps silently at the edges of `Int64`; see [Arithmetic](/docs/sql-reference/operators-and-expressions).

### Integer literals larger than `Int64`

A literal between 9223372036854775808 and 18446744073709551615 is read as an unsigned 64-bit value. It can be stored in
a `UInt64` column and compared correctly, but arithmetic on it uses the signed 64-bit rules and gives surprising
results (see [Arithmetic](/docs/sql-reference/operators-and-expressions)).

## See also

- [Floating-point types](/docs/sql-reference/data-types/floating-point)
- [Type conversion](/docs/sql-reference/data-types/type-conversion)
- [Arithmetic operators](/docs/sql-reference/operators-and-expressions)
