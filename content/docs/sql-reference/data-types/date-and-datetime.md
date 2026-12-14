---
title: "Date and DateTime"
sidebar_label: "Date and DateTime"
sidebar_position: 5
description: "Date (years 0001 to 9999) and DateTime (UTC, second precision): accepted text, storage, comparison, arithmetic and the places where they print as numbers."
doc_type: reference
---

`Date` is a calendar day and `DateTime` a calendar day with a time of day to the second. Both are stored as plain
integers (days or seconds since 1970-01-01 UTC) and formatted as text when a column is selected.

| Type | Stored as | Bytes | Text form | Range |
|---|---|---|---|---|
| `Date` | days since 1970-01-01, signed 32-bit | 4 | `YYYY-MM-DD` | 0001-01-01 to 9999-12-31 |
| `DateTime` | seconds since 1970-01-01 00:00:00 UTC, signed 64-bit | 8 | `YYYY-MM-DD HH:MM:SS` | 0001-01-01 00:00:00 to 9999-12-31 23:59:59 |

There are no time zones: a `DateTime` is always UTC and the text carries no zone. There is no sub-second precision.
Dates before 1970 are negative numbers, and the full range of years 1 to 9999 works.

## Examples

```sql
CREATE DATABASE docs_dates;
USE docs_dates;
CREATE TABLE events (id Int32, day Date, happened DateTime);
INSERT INTO events VALUES (1, '2024-01-15', '2024-01-15 10:30:00'), (2, '2024-02-29', '2024-02-29 23:59:59'), (3, '0001-01-01', '1970-01-01 00:00:00'), (4, '9999-12-31', '9999-12-31 23:59:59');
SELECT id, day, happened FROM events ORDER BY id;
```

```result
id  day         happened
--  ----------  -------------------
1   2024-01-15  2024-01-15 10:30:00
2   2024-02-29  2024-02-29 23:59:59
3   0001-01-01  1970-01-01 00:00:00
4   9999-12-31  9999-12-31 23:59:59
(4 rows)
```

Dates order and compare chronologically, and a string literal on the other side of a comparison is read as a date:

```sql
SELECT id FROM events WHERE day > '2024-01-01' AND day < '2025-01-01' ORDER BY id;
```

```result
id
--
1
2
(2 rows)
```

```sql
SELECT id FROM events WHERE happened >= '2024-02-01 00:00:00' AND happened < '3000-01-01 00:00:00' ORDER BY id;
```

```result
id
--
2
(1 row)
```

## Accepted text

`INSERT ... VALUES` converts the quoted text with these rules. The whole text must match; anything left over is an error.

| Type | Format | Accepted | Refused |
|---|---|---|---|
| `Date` | `Y-M-D` | `'2024-01-15'`, `'2024-1-5'`, leading whitespace `' 2024-01-15'` | `'2024-01-15 '` (trailing space), `'2024-01-15T10:00:00'`, `'2024-02-30'`, `'2023-02-29'`, `'0000-12-31'`, `'10000-01-01'`, `'-2024-01-15'` |
| `DateTime` | `Y-M-D H:M:S` | `'2024-01-15 10:30:00'`, `'2024-1-5 1:2:3'` | `'2024-01-15'` (no time), `'2024-01-15 24:00:00'`, `'2024-01-15 23:59:60'`, `'2024-01-15 10:00:00.5'`, `'2024-01-15 10:00:00Z'`, `'2024-01-15 10:00:00+02:00'`, `'2024-01-15T10:00:00'` |

The day must exist in its month (leap years are honoured), the year must be 1 to 9999, the hour 0 to 23, the minute and
second 0 to 59. A refused value fails the statement with `Invalid Date value: <text>` or `Invalid DateTime value: <text>`.

A number is **not** accepted by `INSERT ... VALUES` for these types: `INSERT INTO t VALUES (19737)` into a `Date`
column fails with `Invalid Date value: 19737`.

```sql error="Invalid Date value: 2024-02-30"
INSERT INTO events VALUES (5, '2024-02-30', '2024-01-15 10:30:00');
```

```sql error="Invalid DateTime value: 2024-01-15"
INSERT INTO events VALUES (6, '2024-01-15', '2024-01-15');
```

`INSERT ... SELECT` is more permissive: it accepts the same text and also a whole number, read as a day count or as
seconds since the epoch, which makes it the way to copy a date column from one table to another.

```sql
CREATE TABLE copies (day Date, happened DateTime);
INSERT INTO copies SELECT 19737, 1705314600 FROM events WHERE id = 1;
SELECT day, happened FROM copies;
```

```result
day         happened
----------  -------------------
2024-01-15  2024-01-15 10:30:00
(1 row)
```

## Behaviour

### Comparison with text and numbers

- Against a string, the string is converted with `CAST` to the column's type first. It must be in the accepted format;
  anything else is an error, not a non-match. `WHERE happened >= '2024-02-01'` fails because a `DateTime` needs a time of
  day, and `WHERE day = 'x'` fails with `CAST: invalid Date value: x`.
- Against an integer, the stored number is compared: `day = 19737` is true for 2024-01-15.
- A `Date` and a `DateTime` column are different numbers (days against seconds), so `happened = day` never matches.

### Arithmetic returns numbers

`Date + 1` adds one day to the stored number and `DateTime + 3600` one hour, but the result is a plain integer, not a
date. There is no date arithmetic type.

```sql
SELECT id, day + 30 AS thirty_days_later_as_number, happened + 3600 AS an_hour_on_as_number FROM events WHERE id = 1;
```

```result
id  thirty_days_later_as_number  an_hour_on_as_number
--  ---------------------------  --------------------
1   19767                        1705318200
(1 row)
```

### Where the number shows through

A selected column of type `Date` or `DateTime` prints as text, and so do `min` and `max` of one, a date column used as a
`GROUP BY` key, and a date column carried through a subquery or a `UNION`. Two places still return the underlying integer:

- `CAST(x AS Date)` and `CAST(x AS DateTime)`, which return the number unchanged (they only validate text),
- the result of `if`, `CASE` and `coalesce` over date columns.

`CAST(day AS String)` converts back to the text form, and `SELECT DISTINCT` keeps the text form.

```sql
SELECT min(day) AS first_day, max(happened) AS last_moment FROM events;
```

```result
first_day   last_moment
----------  -------------------
0001-01-01  9999-12-31 23:59:59
(1 row)
```

```sql
SELECT CAST(day AS String) AS day_text, CAST(day AS Int32) AS day_number FROM events WHERE id = 1;
```

```result
day_text    day_number
----------  ----------
2024-01-15  19737
(1 row)
```

### Default value

The default of a `Date` is `1970-01-01` (day 0) and of a `DateTime` `1970-01-01 00:00:00`.

## Errors

```sql error="CAST: invalid Date value: x"
SELECT id FROM events WHERE day = 'x';
```

## See also

- [Type conversion](/docs/sql-reference/data-types/type-conversion)
- [Comparison operators](/docs/sql-reference/operators-and-expressions)
- [Literals](/docs/sql-reference/syntax/lexical-rules#lexical)
