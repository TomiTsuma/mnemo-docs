---
title: "FROM"
sidebar_label: "FROM"
sidebar_position: 3
description: "The sources a SELECT reads: tables, qualified names, views, aliases and subqueries."
doc_type: reference
---

The `FROM` clause names the one source that a `SELECT` reads. Further sources are added with
[`JOIN`](/docs/sql-reference/statements/select/joins).

## Syntax {#syntax}

```syntax
FROM <source> [JOIN ...]

<source> ::= [<database>.]<table> [[AS] <alias>] [AS OF VERSION <n> | AS OF TIMESTAMP '<time>']
           | (<select>) [AS] <alias>
           | <view> [[AS] <alias>]
           | <cte_name> [[AS] <alias>]
           | CONNECTOR <connector>.<resource> [[AS] <alias>]
           | <stream> [[AS] <alias>] [WINDOW <window>]
```

| Source | Meaning |
|---|---|
| `<table>` | A table of the current database, or `<database>.<table>` of any database. |
| `<view>` | A view is expanded and read like a table. See [Views](/docs/sql-reference/views). |
| `(<select>) <alias>` | A derived table. The alias is optional; add one to qualify its columns. |
| `<cte_name>` | A name defined by [`WITH`](/docs/sql-reference/statements/select/with). |
| `AS OF ...` | Reads an older version of a table. See [Time travel](/docs/sql-reference/statements/select/time-travel). |
| `CONNECTOR`, stream | See [Reading connectors and streams](/docs/sql-reference/statements/select/connectors-and-streams). |

`FROM` is optional: `SELECT 1` has no source and is evaluated once.

## Examples {#examples}

```sql
CREATE DATABASE docs_from;
USE docs_from;
CREATE TABLE customers (id Int64, name String, segment String, country String);
CREATE TABLE orders (id Int64, customer_id Int64, amount Float64, qty Int64, status String, ordered_on Date);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
INSERT INTO orders VALUES (1, 1, 120.5, 2, 'paid', '2026-01-05'), (2, 1, 80.0, 1, 'paid', '2026-01-20'), (3, 2, 15.25, 3, 'refunded', '2026-02-01'), (4, 3, 300.0, 5, 'paid', '2026-02-11'), (5, 3, 20.0, 1, 'open', '2026-03-02'), (6, 9, 42.0, 1, 'paid', '2026-03-09');
SELECT name FROM customers WHERE id = 2;
```

```result
name
----
Bo
(1 row)
```

A table of any database is named `<database>.<table>`:

```sql
SELECT name FROM docs_from.customers WHERE id = 3;
```

```result
name
----
Cy
(1 row)
```

An alias, with or without `AS`, can then qualify the columns:

```sql
SELECT c.name FROM customers AS c WHERE c.id = 4;
```

```result
name
----
Di
(1 row)
```

A derived table is a subquery in `FROM`. An alias is optional but needed to qualify its columns (`alias.column`):

```sql
SELECT t.segment, t.n FROM (SELECT segment, count(*) AS n FROM customers GROUP BY segment) AS t WHERE t.n > 1 ORDER BY t.segment;
```

```result
segment     n
----------  -
enterprise  2
smb         2
(2 rows)
```

A view is read like a table:

```sql
CREATE VIEW smb_customers AS SELECT id, name FROM customers WHERE segment = 'smb';
SELECT * FROM smb_customers ORDER BY id;
```

```result
id  name
--  ----
2   Bo
3   Cy
(2 rows)
```

## Behaviour {#behaviour}

- **One source, then joins.** `FROM a, b` is a syntax error; use `JOIN ... ON`.
- **Name resolution.** An unqualified table name is looked up in the current database (see `USE`). A table or view
  wins over a stream of the same name.
- **Qualifying columns.** `alias.column` works when the source has an alias. Without an alias, `table.column` works.
  For a source written `db.t`, `t.column` works in a plain query; in a join, give it an alias
  (`FROM db.t x JOIN ... ON x.a = ...`), because `t.column` is then not found. A three-part name such as
  `db.t.column` is a syntax error.
- **Column names with `*`.** With an alias, with a join, or over a derived table, `SELECT *` names the columns
  `alias.column`. See [The select list](/docs/sql-reference/statements/select/select-list#star).
- **Derived tables and views are evaluated first**, in full, then read by the outer query.
- **Privileges.** The `SELECT` privilege is checked on every table that is read, including the tables behind a
  view, a join and a derived table.
- **No alias check.** Repeating an alias, or joining a table to itself without aliases, is not rejected, and the
  result is then ambiguous. Always alias a self join.

## Errors {#errors}

```sql error="Unknown table: nope"
SELECT * FROM nope;
```

```sql error="Unknown table: other_db.customers"
SELECT * FROM other_db.customers;
```

A derived table without an alias is accepted; its columns are then referred to by their bare names:

```sql
SELECT id FROM (SELECT id FROM customers) ORDER BY id;
```

```result
id
--
1
2
3
4
5
(5 rows)
```

A comma between tables:

```sql error="unexpected token ','"
SELECT c.name FROM customers c, orders o;
```

## See also {#see-also}

- [JOIN](/docs/sql-reference/statements/select/joins)
- [WITH (common table expressions)](/docs/sql-reference/statements/select/with)
- [Views](/docs/sql-reference/views)
