---
title: "INSERT, UPDATE, DELETE and SET"
sidebar_label: "Data changes"
sidebar_position: 6
description: "Add, change and remove rows, and the SET statement."
doc_type: reference
---

## INSERT {#insert}

```syntax
INSERT INTO <table> [(<column>, ...)] VALUES (<value>, ...) [, ...]
INSERT INTO <table> [(<column>, ...)] SELECT ...
```

```sql
CREATE DATABASE docs_dml;
USE docs_dml;
CREATE TABLE products (id Int64, name String, price Float64, added Date) ENGINE = Part;
INSERT INTO products VALUES (1, 'pen', 1.5, '2025-01-10'), (2, 'book', 12, '2025-02-01');
CREATE TABLE cheap (id Int64, name String) ENGINE = Memory;
INSERT INTO cheap SELECT id, name FROM products WHERE price < 5;
SELECT * FROM cheap;
```

```result
id  name
--  ----
1   pen
(1 row)
```

A value that cannot be converted to the column's type is refused:

```sql error
INSERT INTO products VALUES ('abc', 'ink', 3, '2025-03-01');
```

```result
Error: Exception: Invalid Int64 value: 'abc'
```

To load from an external system see [connectors](/docs/data-integration/connectors). Because one request is limited
to 65,536 bytes, split large loads into several `INSERT` statements.

## UPDATE {#update}

```syntax
UPDATE <table> SET <column> = <expression> [, ...] [WHERE <condition>]
```

Without `WHERE` every row changes. The reply counts the rows.

```sql
UPDATE products SET price = price * 2 WHERE name = 'pen';
```

```result
rows_updated
------------
1
(1 row)
```

## DELETE {#delete}

```syntax
DELETE FROM <table> [WHERE <condition>]
```

```sql
DELETE FROM products WHERE id = 2;
```

```result
rows_deleted
------------
1
(1 row)
```

```sql
SELECT id, name, price, added FROM products ORDER BY id;
```

```result
id  name  price  added
--  ----  -----  ----------
1   pen   3      2025-01-10
(1 row)
```

## SET {#set}

```syntax
SET <name> = <value>
```

`SET` stores a setting; `GET /settings` lists the stored values. Server limits are configured with
[environment variables](/docs/reference/environment-variables#environment).

## Atomicity {#atomicity}

The server runs one statement at a time, so a statement never sees another half-finished. There are **no
multi-statement transactions**: if the second of two statements fails, the first remains applied. On a `Part`
table a change is published by a single manifest commit.
