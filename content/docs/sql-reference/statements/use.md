---
title: "USE"
sidebar_label: "USE"
sidebar_position: 30
description: "Choose the database that unqualified table names refer to, per credential."
doc_type: reference
---

`USE` sets the **current database**: the database in which a statement looks for the tables you name without a
`database.` prefix, and in which `CREATE TABLE` creates a table.

Since 0.1.0-rc2 the current database is kept **per credential**, not per server and not per connection. This page
explains what that means, because it is the part of `USE` that surprises people.

## Syntax {#syntax}

```syntax
USE [DATABASE | SCHEMA] <name>
USE PROJECT <name>
USE ENVIRONMENT <name>
USE ORGANIZATION <name>
```

| Form | Meaning |
|---|---|
| `USE <name>` | Make database `<name>` current. |
| `USE DATABASE <name>` | The same, with the keyword spelled out. |
| `USE SCHEMA <name>` | The same: `SCHEMA` is a synonym of `DATABASE`. |
| `USE PROJECT <name>`, `USE ENVIRONMENT <name>`, `USE ORGANIZATION <name>` | Set a tenancy scope, not the database. They name entities described in [security and tenancy](/docs/security) and do not change the current database. |

The name must be an existing database, written with the case it was created with. The statement has no other options.

## Examples {#examples}

On a fresh server nothing is current, so a `CREATE TABLE` before any `USE` fails:

```sql error="Unknown database: default"
CREATE TABLE orders (id Int32);
```

Two databases, one table in each. After the last `USE`, unqualified names mean `docs_south`:

```sql
CREATE DATABASE docs_north;
CREATE DATABASE docs_south;
USE docs_north;
CREATE TABLE stores (id Int32, city String);
USE docs_south;
CREATE TABLE depots (id Int32, city String);
SHOW TABLES;
```

```result
name
------
depots
(1 row)
```

A table of another database is reached with a qualified name, or by switching back:

```sql
CREATE DATABASE docs_east;
CREATE DATABASE docs_west;
USE docs_east;
CREATE TABLE shops (id Int32, city String);
INSERT INTO shops VALUES (1, 'Oslo');
USE docs_west;
SELECT * FROM docs_east.shops;
```

```result
id  city
--  ----
1   Oslo
(1 row)
```

`USE DATABASE` and `USE SCHEMA` are the same statement:

```sql
CREATE DATABASE docs_spelled;
USE DATABASE docs_spelled;
USE SCHEMA docs_spelled;
SHOW TABLES;
```

```result
name
----
(0 rows)
```

## Behaviour {#behaviour}

### A fresh server has no database {#fresh-server}

A server that has never run `CREATE DATABASE` has no database at all, and a credential that has not run `USE` has no
current database. `CREATE TABLE` does not create a database on the fly:

The example at the top of this page shows it: on a server with no database, the first `CREATE TABLE` fails.

Create a database and run `USE` first, as every example in this documentation does. A statement whose table name
carries its own database (`SELECT * FROM docs_east.shops`, `CREATE TABLE docs_east.t (a Int32)`, `INSERT INTO
docs_east.shops ...`) works with no current database, and so do `SHOW DATABASES` and `CREATE DATABASE`.

### The current database belongs to a credential {#per-credential}

The server remembers one current database for each distinct `Authorization` header value:

- A request with `Authorization: Basic ...` and a request with `Authorization: Bearer <token>` are different
  credentials, even when they authenticate the same user. Each has its own current database.
- Requests without an `Authorization` header (possible only on a server started with `--insecure`) share one
  anonymous credential, and so share one current database. That is why the examples in this documentation, which send
  no header, see the effect of their own earlier `USE`.
- A credential that has never run `USE` starts in the server's database. A server with no databases has none.
- The choice survives between requests and between connections that send the same header, and it is not shared with
  any other header.
- The choice lives in the server process. A restart forgets it, and every credential starts again without a current
  database. Databases and tables are not forgotten, only which one is current.
- The server keeps at most 10000 such entries. When the table is full, an arbitrary entry is evicted to make room, and
  that credential is back in the server's database.

This is easy to see with two credentials against one server. On an `--insecure` server the user `admin` has the
password `admin`. The commands below sign in once for a token, then run `USE` and `SHOW TABLES` under the two
credentials and under none:

```bash
TOKEN=$(curl -s -X POST http://127.0.0.1:1143/v1/auth/login \
  -d '{"username":"admin","password":"admin"}' | python3 -c "import sys,json; print(json.load(sys.stdin)['token'])")
BASIC="Authorization: Basic $(printf 'admin:admin' | base64)"
BEARER="Authorization: Bearer $TOKEN"

curl -s -X POST http://127.0.0.1:1143/query -H "$BASIC"  --data-binary "USE north"
curl -s -X POST http://127.0.0.1:1143/query -H "$BEARER" --data-binary "USE south"

curl -s -X POST http://127.0.0.1:1143/query -H "$BASIC"  --data-binary "SHOW TABLES"   # the tables of north
curl -s -X POST http://127.0.0.1:1143/query -H "$BEARER" --data-binary "SHOW TABLES"   # the tables of south
curl -s -X POST http://127.0.0.1:1143/query              --data-binary "SHOW TABLES"   # no header: its own session
```

Run against a server where `north` has a table `a` and `south` has a table `b`, the three `SHOW TABLES` calls return
`a`, `b` and no rows (the anonymous session never ran `USE`), and `CREATE TABLE c (x Int32)` without a header fails with
`Unknown database: default`.

The `/metrics` endpoint reports the current database of the calling credential as `current_database`:

```bash
curl -s http://127.0.0.1:1143/metrics -H "$BASIC"
```

```json
{
  "queries_total": 13,
  "queries_failed": 1,
  "bytes_read": 0,
  "bytes_written": 0,
  "memory_tracked": 0,
  "current_database": "north"
}
```

:::note[What this means for your client]
Use one credential per logical session. Two programs that share a login share a current database, and a `USE` in one
changes where the other's unqualified names resolve. If that is not what you want, qualify table names
(`database.table`) or give each program its own login or token.
:::

### The `X-Mnemo-*` headers do not change the current database {#headers}

`X-Mnemo-User`, `X-Mnemo-Role`, `X-Mnemo-Project`, `X-Mnemo-Environment` and `X-Mnemo-Organization` change **who the
statement runs as** (an administrator may act as another user or role, or scope a request to a tenant). The session is
keyed by the `Authorization` header alone, so the current database stays the one that credential chose. A scoping
header that names a project, environment or organization that does not exist is rejected with status 404 and
`Exception: unknown organization, project or environment in the scoping headers`.

### Which statements use the current database {#what-uses-it}

| Statement | Uses the current database | Accepts `database.table` |
|---|---|---|
| `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`, `SHOW CREATE TABLE`, `SELECT` | yes | yes |
| `DROP TABLE`, `TRUNCATE TABLE`, `DETACH TABLE`, `ALTER TABLE`, `DESCRIBE`, `SHOW TABLES` | yes | **no** |

For the second row, run `USE` first. `DROP TABLE docs_east.shops` is a syntax error (`unexpected token '.'`);
`USE docs_east` followed by `DROP TABLE shops` works.

## Errors {#errors}

```sql error="Unknown database: docs_missing"
USE docs_missing;
```

The HTTP status is 404. Database names are case-sensitive:

```sql error="Unknown database: DOCS_CASED"
CREATE DATABASE docs_cased;
USE DOCS_CASED;
```

`USE` needs a name:

```sql error="expected name"
USE;
```

## See also {#see-also}

- [CREATE DATABASE](/docs/sql-reference/statements/create-database)
- [DROP DATABASE](/docs/sql-reference/statements/drop-database#behaviour): what a credential sees when its current database is dropped
- [SHOW DATABASES and SHOW TABLES](/docs/sql-reference/statements/show-databases-and-tables)
