---
title: "The select list"
sidebar_label: "Select list"
sidebar_position: 2
description: "Expressions, aliases, the star, and how result columns are named in a SELECT."
doc_type: reference
---

The select list is the part of a `SELECT` between the keyword and `FROM`. It holds one or more comma-separated
items, and every item becomes a column of the result.

## Syntax {#syntax}

```syntax
SELECT <item> [, <item> ...] [FROM ...]

<item> ::= * | <qualifier>.* | <expression> [[AS] <alias>]
```

| Part | Meaning |
|---|---|
| `*` | Every column of the `FROM` source, in table order. |
| `<qualifier>.*` | Parsed, but see [the qualified star](#qualified-star): it does not narrow the columns. |
| `<expression>` | A column, a literal, an operator expression, a function call, `CASE`, `CAST`, a scalar subquery or a window function. |
| `AS <alias>` | Names the result column. After `AS` any word is accepted, including words that are also keywords (`AS bucket`, `AS group`). |
| `<alias>` without `AS` | Accepted when the alias is a plain identifier. |

A `SELECT` with no `FROM` is evaluated once, over a single row.

## Examples {#examples}

The examples on this page use two small tables.

```sql
CREATE DATABASE docs_select_list;
USE docs_select_list;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT * FROM customers ORDER BY id;
```

```result
id  name  segment     country
--  ----  ----------  -------
1   Ada   enterprise  UK
2   Bo    smb         US
3   Cy    smb         UK
4   Di    enterprise  DE
5   Ed    free        FR
(5 rows)
```

A select list without `FROM`:

```sql
SELECT 1 + 2 AS three, 'text' AS label, 2.5 AS ratio;
```

```result
three  label  ratio
-----  -----  -----
3      text   2.5
(1 row)
```

Aliases, with and without `AS`. The alias replaces the name the column would otherwise get:

```sql
SELECT id AS customer_id, name customer, upper(segment) AS seg FROM customers ORDER BY id LIMIT 3;
```

```result
customer_id  customer  seg
-----------  --------  ----------
1            Ada       ENTERPRISE
2            Bo        SMB
3            Cy        SMB
(3 rows)
```

`CASE` and arithmetic:

```sql
SELECT id, CASE WHEN id > 3 THEN 'late' ELSE 'early' END AS cohort, (id + 1) * 2 AS doubled FROM customers ORDER BY id LIMIT 3;
```

```result
id  cohort  doubled
--  ------  -------
1   early   4
2   early   6
3   early   8
(3 rows)
```

An alias can be used by later items, in `WHERE`, `GROUP BY`, `HAVING` and `ORDER BY`:

```sql
SELECT amount * qty AS line_total, line_total + 1 AS plus_one FROM orders WHERE line_total > 100 ORDER BY line_total;
```

```result
line_total  plus_one
----------  --------
241         242
1500        1501
(2 rows)
```

## Behaviour {#behaviour}

### Result column names {#column-names}

An item with an alias is named by the alias. An item without one is named by its expression text, normalised by the
server: a column reference keeps its bare name (`name`, even when written `c.name`), a function call is written as
`upper(name)`, and an operator expression is wrapped in parentheses, such as `(id % 2)` or `(1 + 2)`. Two items can
share a name; both columns are returned.

```sql
SELECT id, id % 2, upper(name), count(*) FROM customers GROUP BY id, name ORDER BY id LIMIT 2;
```

```result
id  (id % 2)  upper(name)  count(*)
--  --------  -----------  --------
1   1         ADA          1
2   0         BO           1
(2 rows)
```

### The star {#star}

`SELECT *` returns every column of the source in table order. The names depend on the source:

- A single table without an alias keeps the bare names (`id`, `name`).
- A table with an alias, a derived table, or any query with a `JOIN` names every column `alias.column` (`c.id`,
  `o.amount`). Without an alias the table name is the prefix.

```sql
SELECT * FROM customers c WHERE c.id = 1;
```

```result
c.id  c.name  c.segment   c.country
----  ------  ----------  ---------
1     Ada     enterprise  UK
(1 row)
```

`*` can be combined with other items; the extra columns are added where written.

```sql
SELECT id, * FROM customers WHERE id = 1;
```

```result
id  id  name  segment     country
--  --  ----  ----------  -------
1   1   Ada   enterprise  UK
(1 row)
```

### The qualified star {#qualified-star}

`c.*` and `customers.*` are accepted, but the qualifier does not narrow the result: it expands to the same columns as
`*`, every column of every table in the `FROM` clause. In a join, write the columns you want instead.

```sql
SELECT c.* FROM customers c JOIN orders o ON c.id = o.customer_id WHERE o.id = 1;
```

```result
c.id  c.name  c.segment   c.country  o.id  o.customer_id  o.amount  o.qty  o.status  o.ordered_on
----  ------  ----------  ---------  ----  -------------  --------  -----  --------  ------------
1     Ada     enterprise  UK         1     1              120.5     2      paid      2026-01-05
(1 row)
```

### Aliases {#aliases}

- An alias can be a word that is also a keyword when `AS` is written (`SELECT id AS group`).
- An alias can be quoted with double quotes or backticks (`AS "my id"`), which allows spaces and other characters. The same quoting works for column names and in `ORDER BY`, but not for table or database names.
- The alias is visible to `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY` and to later items of the same select list.
- Aliases are not checked for duplicates: `SELECT id a, name a` returns two columns named `a`.

## Errors {#errors}

`SELECT ALL` is not accepted, only `SELECT DISTINCT` (see [DISTINCT](/docs/sql-reference/statements/select/distinct)):

```sql error="unexpected token 'ALL'"
SELECT ALL segment FROM customers;
```

An empty select list is a syntax error:

```sql error="unexpected token 'FROM'"
SELECT FROM customers;
```

Naming a column that does not exist:

```sql error="Unknown column: nope"
SELECT nope FROM customers;
```

## See also {#see-also}

- [FROM and aliases](/docs/sql-reference/statements/select/from)
- [Operators and expressions](/docs/sql-reference/operators-and-expressions)
- [Functions](/docs/sql-reference/functions)
