---
title: "Date and time functions"
sidebar_label: "Date and time"
sidebar_position: 50
description: "Date and time functions: current time, parsing, parts, truncation to a month and differences."
doc_type: reference
---

`year`, `month`, `day` and `quarter` extract a part of a `Date` or `DateTime`. The functions in
[working with date text](#date-text) parse, truncate and compare dates written as ISO text. There is no `date_add` and
no time zone conversion.

## How dates are stored and calculated

| Type | Stored as | Range |
|---|---|---|
| `Date` | days since 1970-01-01 | `0001-01-01` to `9999-12-31` |
| `DateTime` | seconds since 1970-01-01 00:00:00 | `0001-01-01 00:00:00` to `9999-12-31 23:59:59` |

The calendar is the proleptic Gregorian calendar (the Gregorian rules are applied to years before 1582, and there is no year 0), and every value is **UTC**: there is no time zone conversion. Dates before 1970 are negative numbers and work normally: `1969-12-31 23:59:59` is day `1969-12-31`. The date functions convert the day number to a calendar date with Howard Hinnant's `civil_from_days` algorithm, so leap years follow the Gregorian rule (`2024-02-29` is a valid date, see the examples below).

A value outside the range is rejected when it is stored or cast: `INSERT` raises `Invalid Date value: 10000-01-01`, `CAST` raises `CAST: invalid Date value: 0000-01-01`.

## year {#year}

```syntax
year(date_expr)
```

The calendar year (`1` to `9999`) of a `Date` or `DateTime`, as an `Int64`.

```sql
CREATE DATABASE docs_dt;
USE docs_dt;
CREATE TABLE events (id Int64, day Date, at DateTime);
INSERT INTO events VALUES
  (1, '2024-05-17', '2024-05-17 13:45:10'),
  (2, '0001-01-01', '0001-01-01 00:00:00'),
  (3, '9999-12-31', '9999-12-31 23:59:59'),
  (4, '1969-12-31', '1969-12-31 23:59:59'),
  (5, '2024-02-29', '2024-02-29 00:00:00');
SELECT id, year(day) AS y_from_date, year(at) AS y_from_datetime FROM events ORDER BY id;
```

```result
id  y_from_date  y_from_datetime
--  -----------  ---------------
1   2024         2024
2   1            1
3   9999         9999
4   1969         1969
5   2024         2024
(5 rows)
```

## month {#month}

```syntax
month(date_expr)
```

The month, `1` to `12`, as an `Int64`.

```sql
SELECT id, month(day) AS m_from_date, month(at) AS m_from_datetime FROM events ORDER BY id;
```

```result
id  m_from_date  m_from_datetime
--  -----------  ---------------
1   5            5
2   1            1
3   12           12
4   12           12
5   2            2
(5 rows)
```

## day {#day}

```syntax
day(date_expr)
```

The day of the month, `1` to `31`, as an `Int64`. (`dayofmonth` does not exist.)

```sql
SELECT id, day(day) AS d_from_date, day(at) AS d_from_datetime FROM events ORDER BY id;
```

```result
id  d_from_date  d_from_datetime
--  -----------  ---------------
1   17           17
2   1            1
3   31           31
4   31           31
5   29           29
(5 rows)
```

## quarter {#quarter}

```syntax
quarter(date_expr)
```

The quarter of the year, `1` to `4` (months 1 to 3 are quarter 1), as an `Int64`.

```sql
SELECT id, quarter(day) AS q_from_date, quarter(at) AS q_from_datetime FROM events ORDER BY id;
```

```result
id  q_from_date  q_from_datetime
--  -----------  ---------------
1   2            2
2   1            1
3   4            4
4   4            4
5   1            1
(5 rows)
```

## Which arguments are accepted

The argument is inspected **before it is evaluated**, because a `Date` and a `DateTime` are both plain integers at run time and only the declared type tells days from seconds. Exactly two forms are accepted:

1. **A column** that is declared `Date` or `DateTime` in a table, optionally qualified (`events.day`, `e.day`).
2. **`CAST(expr AS Date)` or `CAST(expr AS DateTime)`.**

Anything else raises `<name> needs a Date or DateTime column argument` (the name is printed as you typed it). That includes a plain string, an integer, an arithmetic expression such as `day + 1`, a function result such as `coalesce(day, day)` or `max(day)`, and a column of a derived table (a subquery in `FROM`), because the subquery's output no longer carries the declared type. Wrapping the derived column in `CAST(q.day AS Date)` works.

```sql
SELECT year(CAST('2024-05-17' AS Date)) AS from_cast_date,
       month(CAST('2024-05-17 10:30:00' AS DateTime)) AS from_cast_datetime,
       year(CAST(q.day AS Date)) AS through_a_derived_table
FROM (SELECT day FROM events WHERE id = 1) q;
```

```result
from_cast_date  from_cast_datetime  through_a_derived_table
--------------  ------------------  -----------------------
2024            5                   2024
(1 row)
```

```sql error="year needs a Date or DateTime column argument"
SELECT year('2024-05-17') AS r;
```

```sql error="year needs a Date or DateTime column argument"
SELECT year(day + 1) AS r FROM events;
```

```sql error="year needs a Date or DateTime column argument"
SELECT year(day) FROM (SELECT day FROM events) q;
```

```sql error="year expects 1 argument"
SELECT year() AS r;
```

## NULL

A `NULL` argument gives `NULL`. The `NULL` check runs before the type check, so `year(NULL)` is `NULL` even though `NULL` has no type.

```sql
SELECT year(NULL) AS null_literal, year(NULLIF(day, day)) AS null_expression FROM events WHERE id = 1;
```

```result
null_literal  null_expression
------------  ---------------
NULL          NULL
(1 row)
```

## Using the parts in a query

The functions work in `WHERE`, `GROUP BY`, and as arguments of other functions and aggregates.

```sql
SELECT year(day) AS y, count(*) AS events FROM events GROUP BY year(day) ORDER BY y;
```

```result
y     events
----  ------
1     1
1969  1
2024  2
9999  1
(4 rows)
```

```sql
SELECT id FROM events WHERE year(at) = 2024 AND quarter(at) = 2;
```

```result
id
--
1
(1 row)
```

```sql
SELECT id, year(day) * 100 + month(day) AS year_month FROM events ORDER BY id;
```

```result
id  year_month
--  ----------
1   202405
2   101
3   999912
4   196912
5   202402
(5 rows)
```

`ORDER BY` accepts only a column or an alias, so `ORDER BY year(day)` fails to parse; select the value under an alias and sort by the alias.

## Working with date text {#date-text}

These take ISO text (`YYYY-MM-DD` or `YYYY-MM-DD HH:MM:SS`, UTC) or a `Date`/`DateTime` column, and return ISO text.

| Function | Result |
|---|---|
| `now`, `today` | The current UTC time or date |
| `toDate(x)`, `toDateTime(x)` | `x` as a date or date and time; invalid input is an error |
| `toDateOrNull(x)`, `toDateTimeOrNull(x)` | The same, with `NULL` for invalid input |
| `parseDateTime(text, format)` | Reads `%Y %m %d %H %M %S` and literal characters |
| `toStartOfMonth(d)` | The first day of the month |
| `toYear(d)`, `toMonth(d)`, `toDayOfMonth(d)`, `toQuarter(d)` | The part, as an integer |
| `dateDiff(unit, from, to)` | Boundaries crossed: `second`, `minute`, `hour`, `day`, `week`, `month`, `quarter`, `year` |

```sql
SELECT toDate('2026-03-15T10:20:30Z') AS d, toStartOfMonth('2026-03-15') AS month_start,
       dateDiff('day', '2026-03-01', '2026-03-15') AS days,
       parseDateTime('15/03/2026 07:05', '%d/%m/%Y %H:%M') AS parsed,
       toDateOrNull('2026-02-29') AS not_a_date;
```

```result
d           month_start  days  parsed               not_a_date
----------  -----------  ----  -------------------  ----------
2026-03-15  2026-03-01   14    2026-03-15 07:05:00  NULL
(1 row)
```

```sql error
SELECT toDate('2026-02-29') AS d;
```

## Date arithmetic on stored values

Arithmetic on `Date` and `DateTime` columns uses the stored integers. These behaviours are verified, and are surprising enough to matter:

- `Date + integer` and `Date - Date` do arithmetic on the day count and return a **plain integer**, not a date: `day + 1` is `19861`, not `2024-05-18`.
- `DateTime - DateTime` is a difference in seconds.
- `min` and `max` of a `Date` or `DateTime` column return the stored integer (days or seconds) rather than the formatted date.
- Comparing a `Date` column with a string literal works and uses the date: `day > '2024-01-01'`.
- `CAST(col AS String)` formats a `Date` or `DateTime` **column** as ISO text. `CAST('2024-05-17' AS Date)` as a literal returns the day number `19860` in the result set, not the text.

```sql
SELECT day + 1 AS next_day_number, day - CAST('2024-01-01' AS Date) AS days_since_new_year,
       at - CAST('2024-05-17 00:00:00' AS DateTime) AS seconds_since_midnight,
       day > '2024-01-01' AS is_this_year, CAST(day AS String) AS iso_text
FROM events WHERE id = 1;
```

```result
next_day_number  days_since_new_year  seconds_since_midnight  is_this_year  iso_text
---------------  -------------------  ----------------------  ------------  ----------
19861            137                  49510                   1             2024-05-17
(1 row)
```

```sql
SELECT max(day) AS latest_day_number, min(at) AS earliest_second FROM events;
```

```result
latest_day_number  earliest_second
-----------------  ---------------
2932896            -62135596800
(1 row)
```

## Errors

```sql error="CAST: invalid Date value: 2024-13-45"
SELECT CAST('2024-13-45' AS Date) AS r;
```

```sql error="CAST: invalid DateTime value: 2024-05-17 25:00:00"
SELECT CAST('2024-05-17 25:00:00' AS DateTime) AS r;
```

```sql error="Invalid Date value: 10000-01-01"
INSERT INTO events VALUES (6, '10000-01-01', '2024-05-17 13:45:10');
```

## See also

- [Functions overview and A to Z index](/docs/sql-reference/functions)
- [Type conversion](/docs/sql-reference/functions): `CAST` to `Date` and `DateTime`.
- [Unsupported functions](/docs/sql-reference/functions): the date functions that do not exist.
- [Data types](/docs/sql-reference/data-types)
