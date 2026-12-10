---
title: "String functions"
sidebar_label: "String"
sidebar_position: 40
description: "UPPER, LOWER, LENGTH, CONCAT, SUBSTRING, TRIM, REPLACE, STARTS_WITH, ENDS_WITH and CONTAINS: arguments, NULL handling, UTF-8 behaviour and exact errors."
doc_type: reference
---

Mnemosyne has 15 string function names (counting aliases): `upper`, `lower`, `length` (aliases `char_length`, `character_length`), `concat`, `substring` (alias `substr`), `trim`, `ltrim`, `rtrim`, `replace`, `starts_with`, `ends_with` and `contains`. Names are case-insensitive. Everything else people expect from SQL or ClickHouse (`left`, `right`, `lpad`, `split_part`, regular expressions, `position`, `reverse`, `||`) does not exist; see the [unsupported list](/docs/sql-reference/functions).

Rules shared by all of them:

- **Text positions and lengths are counted in UTF-8 characters**, not bytes: `length('héllo')` is `5`.
- **Numbers are accepted and converted to text first.** `upper(12)` is `'12'` and `length(12345)` is `5`. A `Float64` is converted with 15 significant digits (`length(1/3)` is `17`, the length of `'0.333333333333333'`). This differs from [`CAST(x AS String)`](/docs/sql-reference/functions), which keeps the shortest text that round-trips.
- **Booleans are not accepted.** `TRUE` and comparison results raise `<NAME>: needs a string argument`.
- **A `Date` or `DateTime` value is its stored integer** (days or seconds since 1970-01-01), not the ISO text. Use `CAST(col AS String)` first.
- **The argument count is checked**: `TRIM: expects 1 argument(s), got 2`.
- **NULL in, NULL out**, except `concat`, which ignores `NULL` arguments and never returns `NULL`.

## upper {#upper}

```syntax
upper(s)
```

Converts the ASCII letters `a` to `z` to upper case and returns a `String`. Characters outside ASCII are **not** changed: `upper('é')` is `'é'`.

```sql
SELECT upper('hello World') AS ascii, upper('héllo') AS non_ascii_unchanged, upper(12) AS number_as_text,
       upper(NULL) AS null_arg;
```

```result
ascii        non_ascii_unchanged  number_as_text  null_arg
-----------  -------------------  --------------  --------
HELLO WORLD  HéLLO                12              NULL
(1 row)
```

```sql error="UPPER: needs a string argument"
SELECT upper(TRUE) AS r;
```

## lower {#lower}

```syntax
lower(s)
```

Converts the ASCII letters `A` to `Z` to lower case. Characters outside ASCII are not changed.

```sql
SELECT lower('Hello WORLD') AS ascii, lower('ÀB') AS non_ascii_unchanged, lower(NULL) AS null_arg;
```

```result
ascii        non_ascii_unchanged  null_arg
-----------  -------------------  --------
hello world  Àb                   NULL
(1 row)
```

## length {#length}

```syntax
length(s)
char_length(s)
character_length(s)
```

Number of UTF-8 characters in `s`, as an `Int64`. `char_length` and `character_length` are aliases. There is no byte-length function (`octet_length`, `byte_length` do not exist).

```sql
SELECT length('héllo') AS accented, char_length('abc') AS alias_one, character_length('日本') AS two_characters,
       length('') AS empty, length(12345) AS number_as_text, length(NULL) AS null_arg;
```

```result
accented  alias_one  two_characters  empty  number_as_text  null_arg
--------  ---------  --------------  -----  --------------  --------
5         3          2               0      5               NULL
(1 row)
```

```sql error="LENGTH: expects 1 argument(s), got 2"
SELECT length('a', 'b') AS r;
```

## char_length {#char_length}

Alias of [`length`](#length).

## character_length {#character_length}

Alias of [`length`](#length).

## concat {#concat}

```syntax
concat([s1, s2, ...])
```

Joins its arguments into one `String`. Any number of arguments is accepted, including none. `NULL` arguments contribute nothing, so the result is never `NULL` (`concat(NULL, NULL)` is the empty string). Numbers are converted to text.

```sql
SELECT concat('a', 'b', 1, NULL, 2.5) AS mixed, concat('x') AS single, concat(NULL, NULL) AS all_null;
```

```result
mixed   single  all_null
------  ------  --------
ab12.5  x
(1 row)
```

```sql error="CONCAT: needs a string argument"
SELECT concat('a', TRUE) AS r;
```

:::note
There is no `||` operator. `SELECT 'a' || 'b'` fails to parse with `Parser: unexpected token '|' after SELECT`. Use `concat`.
:::

## substring {#substring}

```syntax
substring(s, start [, length])
substr(s, start [, length])
```

| Argument | Meaning |
|---|---|
| `s` | The text. |
| `start` | Integer. The first character is position `1`. A fractional value is truncated. |
| `length` | Optional integer, the number of characters to return. Default: the length of `s`. A fractional value is truncated. |

Returns the part of `s` that starts at `start`. `substr` is an alias. Any `NULL` argument gives `NULL`.

Out-of-range arguments never raise an exception:

- A `start` past the end of `s` gives `''`.
- A negative `length` or a `length` of `0` gives `''`.
- A `start` of `0` or less is clamped to `1` **and shortens the result**: the characters that would have been before position `1` are subtracted from `length` (`substr('hello', 0, 3)` is `'he'`, `substr('hello', -1, 3)` is `'h'`). With no `length`, the default length is the full length of `s`, so `substr('hello', -1)` is `'hel'`, not `'o'` as in some other databases.

```sql
SELECT substring('hello', 2) AS from_two, substring('hello', 2, 3) AS three_chars, substr('hello', 0, 3) AS start_zero,
       substr('hello', -1, 3) AS start_negative, substr('hello', -1) AS negative_no_length,
       substring('hello', 10) AS past_end, substring('hello', 2, -1) AS negative_length,
       substring('héllo', 2, 2) AS utf8, substring('hello', NULL) AS null_arg;
```

```result
from_two  three_chars  start_zero  start_negative  negative_no_length  past_end  negative_length  utf8  null_arg
--------  -----------  ----------  --------------  ------------------  --------  ---------------  ----  --------
ello      ell          he          h               hel                                            él    NULL
(1 row)
```

```sql error="SUBSTRING: expects 2 to 3 argument(s), got 1"
SELECT substring('hello') AS r;
```

:::warning[start and length must be integers]
A text `start` or `length` is not validated. `substring('hello', '2')` returns an empty string and `substring('hello', 1, 'a')` returns `'h'`. Pass numbers, or `CAST` the text first.
:::

## substr {#substr}

Alias of [`substring`](#substring).

## trim {#trim}

```syntax
trim(s)
```

Removes leading and trailing whitespace (space, tab, newline, carriage return, form feed, vertical tab). Only the one-argument form exists: there is no way to name the characters to strip, and `TRIM(BOTH 'x' FROM s)` fails to parse.

```sql
SELECT trim('  a b  ') AS both_sides, length(trim('   ')) AS only_spaces, trim(NULL) AS null_arg;
```

```result
both_sides  only_spaces  null_arg
----------  -----------  --------
a b         0            NULL
(1 row)
```

```sql error="TRIM: expects 1 argument(s), got 2"
SELECT trim('xxaxx', 'x') AS r;
```

## ltrim {#ltrim}

```syntax
ltrim(s)
```

Removes leading whitespace only.

```sql
SELECT concat('[', ltrim('  a '), ']') AS r;
```

```result
r
----
[a ]
(1 row)
```

## rtrim {#rtrim}

```syntax
rtrim(s)
```

Removes trailing whitespace only.

```sql
SELECT concat('[', rtrim('  a  '), ']') AS r;
```

```result
r
-----
[  a]
(1 row)
```

## replace {#replace}

```syntax
replace(s, from, to)
```

Replaces every non-overlapping occurrence of `from` in `s` with `to`, scanning left to right. The match is case-sensitive. An empty `from` returns `s` unchanged. If any argument is `NULL` the result is `NULL` (use `coalesce` on `to` if you want `NULL` to mean empty).

```sql
SELECT replace('abcabc', 'b', 'X') AS all_matches, replace('aaa', 'aa', 'b') AS non_overlapping,
       replace('abc', 'b', '') AS delete_it, replace('abc', '', 'X') AS empty_from,
       replace('héllo', 'é', 'e') AS utf8, replace(NULL, 'a', 'b') AS null_arg;
```

```result
all_matches  non_overlapping  delete_it  empty_from  utf8   null_arg
-----------  ---------------  ---------  ----------  -----  --------
aXcaXc       ba               ac         abc         hello  NULL
(1 row)
```

```sql error="REPLACE: expects 3 argument(s), got 2"
SELECT replace('abc', 'b') AS r;
```

## starts_with {#starts_with}

```syntax
starts_with(s, prefix)
```

`1` if `s` begins with `prefix`, otherwise `0` (a boolean, printed as `1` and `0`). Case-sensitive. An empty `prefix` always matches. A `NULL` argument gives `NULL`. The ClickHouse spelling `startsWith` does not exist.

```sql
SELECT starts_with('hello', 'he') AS yes, starts_with('Hello', 'he') AS case_sensitive,
       starts_with('he', 'hello') AS longer_prefix, starts_with('abc', '') AS empty_prefix,
       starts_with(NULL, 'a') AS null_arg;
```

```result
yes  case_sensitive  longer_prefix  empty_prefix  null_arg
---  --------------  -------------  ------------  --------
1    0               0              1             NULL
(1 row)
```

## ends_with {#ends_with}

```syntax
ends_with(s, suffix)
```

`1` if `s` ends with `suffix`, otherwise `0`. Same rules as [`starts_with`](#starts_with).

```sql
SELECT ends_with('hello', 'lo') AS yes, ends_with('abc', 'abcd') AS longer_suffix, ends_with('abc', '') AS empty_suffix;
```

```result
yes  longer_suffix  empty_suffix
---  -------------  ------------
1    0              1
(1 row)
```

## contains {#contains}

```syntax
contains(s, needle)
```

`1` if `needle` occurs anywhere in `s`, otherwise `0`. Same rules as [`starts_with`](#starts_with). Numbers are converted to text, so `contains(12345, 34)` is `1`.

```sql
SELECT contains('hello', 'ell') AS yes, contains('hello', 'ELL') AS case_sensitive,
       contains('hello', '') AS empty_needle, contains(12345, 34) AS number_as_text, contains(NULL, 'a') AS null_arg;
```

```result
yes  case_sensitive  empty_needle  number_as_text  null_arg
---  --------------  ------------  --------------  --------
1    0               1             1               NULL
(1 row)
```

## replaceAll, position and splitByChar {#split}

`replaceAll` is the same as `replace`. `position(haystack, needle)` is the 1-based character index, `0` when absent.
`splitByChar(separator, s)` splits on one character and returns a JSON array of strings, which the
[JSON functions](/docs/sql-reference/functions/conversion-and-json) can read.

```sql
SELECT replaceAll('a-b-c', '-', '/') AS replaced, position('hello', 'l') AS first_l,
       splitByChar(',', 'a,b,c') AS parts, JSONExtractString(splitByChar(',', 'a,b,c'), 1) AS second;
```

```result
replaced  first_l  parts          second
--------  -------  -------------  ------
a/b/c     3        ["a","b","c"]  a
(1 row)
```

## Using the functions in a query

String functions work anywhere an expression is allowed: select list, `WHERE`, `GROUP BY`, `HAVING`, and as arguments to aggregates.

:::note
`ORDER BY` accepts a column or an alias, not a function call. `ORDER BY upper(s)` fails with `Parser: unexpected token '(' after SELECT`; select `upper(s) AS u` and write `ORDER BY u`.
:::

```sql
CREATE DATABASE docs_str;
USE docs_str;
CREATE TABLE people (id Int64, name String);
INSERT INTO people VALUES (1, 'ada lovelace'), (2, 'Grace Hopper'), (3, 'alan turing');
SELECT upper(substring(name, 1, 1)) AS initial, count(*) AS people FROM people WHERE starts_with(lower(name), 'a') GROUP BY upper(substring(name, 1, 1)) ORDER BY initial;
```

```result
initial  people
-------  ------
A        2
(1 row)
```

## See also

- [Functions overview and A to Z index](/docs/sql-reference/functions)
- [Null handling](/docs/sql-reference/functions): `coalesce`, `ifnull`, `nullif`.
- [Type conversion](/docs/sql-reference/functions): `CAST`.
- [Full-text search](/docs/sql-reference/functions): `MATCH`.
