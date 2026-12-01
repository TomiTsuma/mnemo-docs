---
title: "Reading from a connector"
sidebar_label: "Reading from a connector"
sidebar_position: 9
description: "Query a connector's resource with SELECT ... FROM CONNECTOR, load it into a table with INSERT ... SELECT, and join it with tables."
doc_type: reference
---

A `FROM CONNECTOR` clause makes a resource of an external system the source of a query, in place of a table. Mnemosyne
fetches the resource when the statement runs, turns the response into rows, and then evaluates the rest of the query
(`WHERE`, `GROUP BY`, `ORDER BY`, joins, `LIMIT`) itself. Nothing is cached: every statement fetches again.

Only the [REST connector](/docs/data-integration/connectors/rest-connector) can be read in this release. A
[PostgreSQL](/docs/data-integration/connectors/postgres-connector) or [S3](/docs/data-integration/connectors/s3-connector)
connector fails with a "not implemented" error.

## Syntax {#syntax}

```syntax
SELECT <select list>
FROM CONNECTOR <connector>.<resource> [[AS] <alias>]
    [[LEFT] JOIN <table> [[AS] <alias>] ON <condition>]
    [WHERE <condition>] [GROUP BY ...] [HAVING ...] [ORDER BY ...] [LIMIT ...]

INSERT INTO <table> [(<column>, ...)] SELECT <select list> FROM CONNECTOR <connector>.<resource> ...
```

| Part | Required | Meaning |
|---|---|---|
| `<connector>` | required | An existing connector. |
| `.<resource>` | required | The resource to read, a single identifier written after a dot with no spaces. For a REST connector it is appended to `BASE_URL` as the request path. Without the dot the statement fails with `Parser: expected . after connector name`. |
| `[AS] <alias>` | optional | A name for the resource. With an alias, columns are qualified by it (`c.id`), and `SELECT *` returns `c.id` rather than `id`. Always use one when you join. |

The resource name is an ordinary identifier: it cannot contain `/`, and it cannot be a reserved word (for example a
resource named `databases` fails with `Parser: expected table name`). Quoting does not help. Put path prefixes in
`BASE_URL`.

## Column resolution and types {#types}

The connector returns a set of columns, and the query is checked against them when it runs:

- A column that the resource does not have is an error, the same as for a table: `Unknown column: <name>`.
  The check is made after the read, so the read still counts in the connector's metrics.
- The columns are the keys of the **first** object in the JSON array, in alphabetical order. Keys that only
  later objects have are not columns. See the [REST connector](/docs/data-integration/connectors/rest-connector#response-format).
- A resource that returns `[]` has no columns, so there is nothing to check: selecting any column name from it
  returns zero rows without an error.
- **Every column is text** (`String`), including numbers, booleans and `null`. This has consequences for
  every expression:

| You write | What happens |
|---|---|
| `WHERE age > 26` | compares text with a number and silently returns **no rows** |
| `WHERE age > '26'` | compares as text: `'5' > '26'` is true and `'100' > '26'` is false (a score of 5 passes, a score of 100 does not) |
| `ORDER BY age` | sorts as text: `100`, `30`, `5` |
| `age + 1`, `SUM(age)` | error: `Arithmetic requires numeric operands`, `SUM needs numeric values` |
| `WHERE CAST(age AS Int64) > 26` | numeric comparison: correct |
| `SUM(CAST(age AS Int64))` | numeric sum: correct |

So convert with `CAST(<column> AS <type>)` before comparing or computing, and select the cast under an alias if you
want to sort by it (`SELECT CAST(points AS Int64) AS p ... ORDER BY p`). A JSON `null` is the text `null`, and a
missing key is the empty string: filter them with `= 'null'` and `= ''`.

`COUNT(*)`, `DISTINCT`, `GROUP BY` on a text column, `IN` lists of text, `LIMIT` and aliases work as they do on a
table.

## Examples {#examples}

These examples read from the [mock REST server](/docs/data-integration/connectors/rest-connector#mock-server), which
serves a `customers` resource with three objects. They are marked `no-run` because the page verifier has no service
to call; each one was run against a live server, and the output shown is what it returned.

```sql
CREATE DATABASE docs_read;
USE docs_read;
```

```sql no-run
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://host.docker.internal:8000' SCHEMA 'customers';
SELECT * FROM CONNECTOR crm.customers;
```

```text
age  id  name
---  --  -------
25   1   Alice
30   2   Bob
35   3   Charlie
(3 rows)
```

The columns are sorted alphabetically, not in document order. Filter, sort and aggregate, converting numbers first:

```sql no-run
SELECT name FROM CONNECTOR crm.customers WHERE CAST(age AS Int64) > 26 ORDER BY name;
SELECT SUM(CAST(age AS Int64)) AS total_age FROM CONNECTOR crm.customers;
SELECT COUNT(*) AS customers FROM CONNECTOR crm.customers;
```

```text
name
-------
Bob
Charlie
(2 rows)

total_age
---------
90
(1 row)

customers
---------
3
(1 row)
```

The pitfall of the text columns. Without a cast the comparison to a number finds nothing, and no error says so:

```sql no-run
SELECT name FROM CONNECTOR crm.customers WHERE age > 26;
```

```text
name
----
(0 rows)
```

Aliases qualify the columns. Without a `JOIN`, `SELECT *` on an aliased resource returns the qualified names:

```sql no-run
SELECT c.id, c.name FROM CONNECTOR crm.customers AS c ORDER BY c.id;
SELECT * FROM CONNECTOR crm.customers AS c WHERE c.id = '2';
```

```text
id  name
--  -------
1   Alice
2   Bob
3   Charlie
(3 rows)

c.age  c.id  c.name
-----  ----  ------
30     2     Bob
(1 row)
```

An unknown column, and a resource the service does not have (the mock answers `404`):

```sql no-run
SELECT bogus FROM CONNECTOR crm.customers;
SELECT * FROM CONNECTOR crm.missing;
```

```text
Error: Exception: Unknown column: bogus

Error: Exception: REST connector: HTTP 404
```

### Loading a resource into a table {#insert-select}

`INSERT INTO ... SELECT ... FROM CONNECTOR` is the way to keep a copy. The values are converted to the types of the
destination columns, so no `CAST` is needed here, and the number of selected columns must match the table (or the
column list):

```sql no-run
CREATE TABLE customers (id Int64, name String, age Int64);
INSERT INTO customers SELECT id, name, age FROM CONNECTOR crm.customers;
SELECT * FROM customers ORDER BY id;
```

```text
id  name     age
--  -------  ---
1   Alice    25
2   Bob      30
3   Charlie  35
(3 rows)
```

A value that cannot be converted fails the whole statement and inserts nothing:

```sql no-run
CREATE TABLE strict_ids (n Int64);
INSERT INTO strict_ids SELECT name FROM CONNECTOR crm.customers;
```

```text
Error: Exception: INSERT ... SELECT: cannot convert value 'Alice' to column type Int64
```

### Joining a connector with a table {#joins}

The connector must be the `FROM` source, and the other side a table. `LEFT JOIN` works. Because the connector's
columns are text, a join key that is a number in the table needs a `CAST` on the connector side; without it the
inner join silently returns no rows.

```sql no-run
CREATE TABLE tiers (customer_id Int64, tier String);
INSERT INTO tiers VALUES (1, 'gold'), (3, 'silver');
SELECT c.name, t.tier FROM CONNECTOR crm.customers AS c JOIN tiers AS t ON CAST(c.id AS Int64) = t.customer_id ORDER BY c.name;
SELECT c.name, t.tier FROM CONNECTOR crm.customers AS c LEFT JOIN tiers AS t ON CAST(c.id AS Int64) = t.customer_id ORDER BY c.name;
SELECT c.name, t.tier FROM CONNECTOR crm.customers AS c JOIN tiers AS t ON c.id = t.customer_id ORDER BY c.name;
```

```text
name     tier
-------  ------
Alice    gold
Charlie  silver
(2 rows)

name     tier
-------  ------
Alice    gold
Bob      NULL
Charlie  silver
(3 rows)

name  tier
----  ----
(0 rows)
```

### LIMIT {#limit}

When a query has a `LIMIT` and nothing that could drop or reorder rows (no `WHERE`, `ORDER BY`, aggregate or window
function), only that many rows are taken from the response. The service is still asked for the whole resource: a
REST connector has no way to ask for a page. With a `WHERE` or `ORDER BY`, all rows are read and the limit is applied
at the end.

## Behaviour {#behaviour}

- **Evaluated at run time.** A view whose query reads `FROM CONNECTOR` fetches the resource each time the view is
  queried, and a derived table `FROM (SELECT ... FROM CONNECTOR ...) AS s` works too.
- **Failures.** A refused connection or a timeout is `REST connector: HTTP request failed`; any non-2xx status is
  `REST connector: HTTP <status>`; a body that is not a JSON array of flat objects is one of the parse errors listed
  under [connector errors](/docs/data-integration/connectors/connector-errors). A failed read changes no data.
- **Metrics.** Every read adds one to the connector's `reads` and its returned rows to `rows_read`; see
  [`SHOW CONNECTOR METRICS`](/docs/data-integration/connectors/show-connectors#metrics).
- **Not supported.** `FROM <table> JOIN CONNECTOR ...` and `JOIN CONNECTOR` between two connectors fail with
  `Parser: expected table name`. `ORDER BY CAST(...)` directly is not accepted either (sort by the alias of a cast).
- **Name clashes.** If a table has the same name as the connector's resource and you join them without aliases, the
  columns are not distinguishable. Alias both sides.

## Errors {#errors}

These run without a service. The first two need no network at all, and the third uses a port where nothing listens:

```sql error="Unknown connector: nosuch"
SELECT * FROM CONNECTOR nosuch.customers;
```

```sql error="Parser: expected . after connector name"
CREATE CONNECTOR offline TYPE REST BASE_URL 'http://127.0.0.1:1';
SELECT * FROM CONNECTOR offline;
```

```sql error="REST connector: HTTP request failed"
SELECT * FROM CONNECTOR offline.customers;
```

A `BASE_URL` without `://`:

```sql error="REST connector: invalid URL"
CREATE CONNECTOR malformed TYPE REST BASE_URL 'crm.example.com';
SELECT * FROM CONNECTOR malformed.customers;
```

A reserved word as the resource, and a connector that cannot be read yet:

```sql error="Parser: expected table name"
SELECT * FROM CONNECTOR offline.databases;
```

```sql error="SELECT FROM POSTGRES connector is not implemented in Phase 1"
CREATE CONNECTOR warehouse TYPE POSTGRES HOST 'db.example.com' PORT 5432 DATABASE 'sales' USER 'reader';
SELECT * FROM CONNECTOR warehouse.customers;
```

Joining the other way round is a syntax error:

```sql error="Parser: expected table name"
CREATE TABLE tier_map (customer_id Int64, tier String);
SELECT t.tier FROM tier_map AS t JOIN CONNECTOR offline.customers AS c ON t.customer_id = c.id;
```

## See also {#see-also}

- [REST connector](/docs/data-integration/connectors/rest-connector): the response format and the mock server
- [Exporting to a connector](/docs/data-integration/connectors/export-to-a-connector)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
