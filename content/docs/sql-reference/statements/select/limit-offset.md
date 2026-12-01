---
title: "LIMIT and OFFSET"
sidebar_label: "LIMIT / OFFSET"
sidebar_position: 10
description: "Return a window of the sorted result: LIMIT n, LIMIT n OFFSET m and LIMIT m, n."
doc_type: reference
---

`LIMIT` caps the number of rows returned and `OFFSET` skips rows first. Both apply after `ORDER BY`.

## Syntax {#syntax}

```syntax
LIMIT <count>
LIMIT <count> OFFSET <offset>
LIMIT <offset>, <count>
```

| Form | Meaning |
|---|---|
| `LIMIT n` | The first `n` rows. |
| `LIMIT n OFFSET m` | Skip `m` rows, then return up to `n`. |
| `LIMIT m, n` | The same as `LIMIT n OFFSET m`. **The offset comes first** in the comma form. |

`n` and `m` are integer literals of zero or more. An expression, a negative number, a decimal or a string is a
syntax error. `OFFSET` on its own, without `LIMIT`, is not accepted.

## Examples {#examples}

```sql
CREATE DATABASE docs_limit;
USE docs_limit;
CREATE TABLE customers (id Int64, name String, segment String, country String);
INSERT INTO customers VALUES (1, 'Ada', 'enterprise', 'UK'), (2, 'Bo', 'smb', 'US'), (3, 'Cy', 'smb', 'UK'), (4, 'Di', 'enterprise', 'DE'), (5, 'Ed', 'free', 'FR');
SELECT name FROM customers ORDER BY id LIMIT 2;
```

```result
name
----
Ada
Bo
(2 rows)
```

Skip two rows and return two:

```sql
SELECT name FROM customers ORDER BY id LIMIT 2 OFFSET 2;
```

```result
name
----
Cy
Di
(2 rows)
```

The comma form, offset first, returns the same rows:

```sql
SELECT name FROM customers ORDER BY id LIMIT 2, 2;
```

```result
name
----
Cy
Di
(2 rows)
```

An offset past the end returns no rows, and `LIMIT 0` returns none:

```sql
SELECT name FROM customers ORDER BY id LIMIT 10 OFFSET 5;
```

```result
name
----
(0 rows)
```

`LIMIT` in a derived table picks the rows that the outer query then sorts:

```sql
SELECT x.n FROM (SELECT name AS n FROM customers ORDER BY id LIMIT 2) x ORDER BY x.n DESC;
```

```result
n
---
Bo
Ada
(2 rows)
```

## Behaviour {#behaviour}

- **Without `ORDER BY`, which rows are returned is not defined.** In practice they are the first rows read, but a
  page of a result needs an `ORDER BY` with a unique key to be repeatable.
- **Aggregates.** `LIMIT` applies to the rows after grouping. `SELECT count(*) FROM t LIMIT 0` returns no rows.
- **Set operations.** After a `UNION`, `INTERSECT` or `EXCEPT`, one `LIMIT` at the very end applies to the combined
  result. A `LIMIT` written on an earlier `SELECT` of the chain is dropped; see
  [Set operations](/docs/sql-reference/statements/select/set-operations#order-and-limit).
- **Connectors.** On `FROM CONNECTOR`, a `LIMIT` with no `WHERE`, `ORDER BY`, aggregate or window stops the remote
  read early. The rows returned are the same.

## Errors {#errors}

```sql error="expected an integer in LIMIT/OFFSET"
SELECT name FROM customers LIMIT -1;
```

```sql error="expected an integer in LIMIT/OFFSET"
SELECT name FROM customers LIMIT 2.5;
```

```sql error="unexpected token '+'"
SELECT name FROM customers LIMIT 1 + 1;
```

```sql error="unexpected token 'OFFSET'"
SELECT name FROM customers ORDER BY id OFFSET 1;
```

## See also {#see-also}

- [ORDER BY](/docs/sql-reference/statements/select/order-by)
