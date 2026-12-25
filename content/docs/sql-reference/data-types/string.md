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

### NULL and strings

A plain `String` column cannot hold SQL NULL: inserting `NULL` is an error. Declare the column `Nullable(String)` to store
NULL. The quoted text `'NULL'` is an ordinary string in either case. See
[NULL and default values](/docs/sql-reference/data-types/nulls-and-defaults).

```sql error="is not Nullable, so it cannot take NULL"
CREATE TABLE labels (id Int32, label String);
INSERT INTO labels VALUES (1, NULL), (2, 'x');
```

```sql
CREATE TABLE tags (id Int32, label Nullable(String));
INSERT INTO tags VALUES (1, NULL), (2, 'x'), (3, 'NULL');
SELECT id, label, label IS NULL AS is_null FROM tags ORDER BY id;
```

```result
id  label  is_null
--  -----  -------
1   NULL   1
2   x      0
3   NULL   0
(3 rows)
```

### Default value

The default of a `String` is the empty string.

### FixedString

`FixedString` is **not** a fixed-width type: it is a `String` under another name. Values of any length are stored
unchanged, with no padding and no truncation. A width argument is accepted and ignored: `FixedString(8)` stores
`'abcdefghijkl'` in full. `DESCRIBE` shows a column declared as bare `FixedString` as `FixedString(0)` and one declared with
a width as `String`.

```sql
CREATE TABLE codes (code FixedString(8));
INSERT INTO codes VALUES ('abcdefghijkl'), ('ab');
SELECT code, length(code) AS chars FROM codes ORDER BY chars;
```

```result
code          chars
------------  -----
ab            2
abcdefghijkl  12
(2 rows)
```

## See also

- [Literals](/docs/sql-reference/syntax/lexical-rules#lexical)
- [Pattern matching and membership](/docs/sql-reference/operators-and-expressions)
- [Type conversion](/docs/sql-reference/data-types/type-conversion)
