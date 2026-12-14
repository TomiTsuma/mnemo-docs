---
title: "String and FixedString"
sidebar_label: "String"
sidebar_position: 4
description: "The String type: quoting, escapes, Unicode, comparison and length limits. FixedString is a String without a width."
doc_type: reference
---

`String` holds text of any length. `FixedString` is registered as a second string type, but it has no width and behaves
exactly like `String` (see [FixedString](#fixedstring)). Neither type accepts a length argument.

## Examples

```sql
CREATE DATABASE docs_string;
USE docs_string;
CREATE TABLE notes (id Int32, body String);
INSERT INTO notes VALUES (1, 'plain'), (2, 'it''s quoted'), (3, ''), (4, 'back\slash'), (5, 'héllo 日本語'), (6, 'two
lines');
SELECT id, body, length(body) AS chars FROM notes ORDER BY id;
```

```result
id  body         chars
--  -----------  -----
1   plain        5
2   it's quoted  11
3                0
4   back\slash   10
5   héllo 日本語    9
6   two\nlines   9
(6 rows)
```

## Behaviour

### Literals and escapes

A string literal is written in single quotes. The only escape is a doubled single quote (`''`), which stands for one
quote. A backslash is an ordinary character: `'back\slash'` is ten characters. A literal may contain a line break and
any Unicode text. An unterminated literal is not an error; it runs to the end of the statement. See
[Literals](/docs/sql-reference/syntax/lexical-rules#lexical) for the full lexical rules.

Double quotes and backticks do not quote strings. They quote identifiers: column names and aliases (see [aliases](/docs/sql-reference/statements/select/select-list#aliases)).

### Length and encoding

Text is stored as UTF-8. The function `length` counts characters, not bytes (`length('日本語')` is 3). There is no
maximum length in the type: a literal in a statement is limited only by the 65,536-byte request body, and longer
values can be built inside the server, for example with `INSERT ... SELECT concat(v, v)`.

```sql
SELECT length('héllo') AS chars, length('日本語') AS cjk;
```

```result
chars  cjk
-----  ---
5      3
(1 row)
```

### Comparison and ordering

Strings are compared byte by byte, so comparison is case-sensitive and uppercase letters sort before lowercase ones.
Digits compare as text: `'10' < '9'`.

```sql
SELECT 'a' < 'b' AS a_lt_b, 'B' < 'a' AS upper_first, 'a' = 'A' AS same_case, '10' < '9' AS as_text, '' < 'a' AS empty_first;
```

```result
a_lt_b  upper_first  same_case  as_text  empty_first
------  -----------  ---------  -------  -----------
1       1            0          1        1
(1 row)
```

A string and a number never compare equal, in either direction, and `<>` is false too: the comparison yields no match
(see [Comparison](/docs/sql-reference/operators-and-expressions)).

### NULL is not a string value

A `String` column cannot hold SQL NULL. `INSERT INTO t VALUES (NULL)` stores the four-character text `NULL`, which then
prints as `NULL` but is a real string: `IS NULL` is false and `= 'NULL'` is true. See
[NULL and default values](/docs/sql-reference/data-types/nulls-and-defaults).

```sql
CREATE TABLE labels (id Int32, label String);
INSERT INTO labels VALUES (1, NULL), (2, 'x');
SELECT id, label, label IS NULL AS is_null, label = 'NULL' AS is_text FROM labels ORDER BY id;
```

```result
id  label  is_null  is_text
--  -----  -------  -------
1   NULL   0        1
2   x      0        0
(2 rows)
```

### Default value

The default of a `String` is the empty string.

### FixedString

`FixedString` is registered in the type factory with a width of 0, and `DESCRIBE` shows it as `FixedString(0)`. It is
**not** a fixed-width type: values of any length are stored unchanged, with no padding and no truncation. A width
argument is rejected by the parser.

```sql
CREATE TABLE codes (code FixedString);
INSERT INTO codes VALUES ('a code much longer than any fixed width');
DESCRIBE codes;
```

```result
name  type
----  --------------
code  FixedString(0)
(1 row)
```

```sql error="column '(' has no type"
CREATE TABLE sized (code FixedString(8));
```

## See also

- [Literals](/docs/sql-reference/syntax/lexical-rules#lexical)
- [Pattern matching and membership](/docs/sql-reference/operators-and-expressions)
- [Type conversion](/docs/sql-reference/data-types/type-conversion)
