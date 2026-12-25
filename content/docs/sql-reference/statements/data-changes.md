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
    [ON CONFLICT (<key> [, ...]) {DO NOTHING | DO UPDATE [SET <column> = {EXCLUDED.<column> | <literal>} [, ...]]}]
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

### ON CONFLICT {#on-conflict}

`ON CONFLICT` makes a load safe to repeat. It names the key columns and says what to do with a row whose key is
already in the table: `DO NOTHING` skips it, `DO UPDATE` replaces the other columns of the existing row.

```sql
CREATE TABLE stock (sku Int64, qty Int64);
INSERT INTO stock VALUES (1, 5), (2, 7);
INSERT INTO stock VALUES (2, 100), (3, 9) ON CONFLICT (sku) DO NOTHING;
INSERT INTO stock VALUES (1, 50) ON CONFLICT (sku) DO UPDATE;
SELECT sku, qty FROM stock ORDER BY sku;
```

```result
sku  qty
---  ---
1    50
2    7
3    9
(3 rows)
```

`SET` keeps the other columns of the existing row:

```sql
CREATE TABLE stock2 (sku Int64, qty Int64, note String);
INSERT INTO stock2 VALUES (1, 5, 'old');
INSERT INTO stock2 VALUES (1, 50, 'new') ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty;
SELECT sku, qty, note FROM stock2;
```

```result
sku  qty  note
---  ---  ----
1    50   old
(1 row)
```

- Rows of one load with the same key count once: the first for `DO NOTHING`, the last for `DO UPDATE`.
- `NULL` keys are equal to each other.
- The table has no declared unique key: a plain `INSERT` still adds duplicates.
- Without `SET`, `DO UPDATE` replaces every non-key column. With `SET column = EXCLUDED.other` or `SET column = <literal>`, only the named columns of the existing row change (`EXCLUDED` is the row you tried to insert). A key column cannot be set, and an expression such as `qty = qty + 1` is refused. Available from **0.1.0-rc7**.
- `DO UPDATE` on existing keys rewrites the table and is **not crash-safe**. `DO NOTHING` only appends.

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
