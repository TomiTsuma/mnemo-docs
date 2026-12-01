---
title: "Reading connectors and streams"
sidebar_label: "Connectors and streams"
sidebar_position: 17
description: "SELECT from an external resource with FROM CONNECTOR, or from a stream of events with an optional WINDOW."
doc_type: reference
---

Besides tables and views, `FROM` can read a resource of a connector (an external service) and a stream (an
append-only log of events). This page covers the `SELECT` side. The objects themselves are described in
[Connectors](/docs/data-integration/connectors) and [Streams](/docs/data-integration/streams).

## Syntax {#syntax}

```syntax
SELECT ... FROM CONNECTOR <connector>.<resource> [[AS] <alias>] [JOIN ...] [WHERE ...] ...
SELECT ... FROM <stream> [[AS] <alias>] [WINDOW <window>] [JOIN ...] [WHERE ...] ...
```

| Part | Required | Meaning |
|---|---|---|
| `<connector>.<resource>` | yes | An existing connector and the resource to read from it. |
| `<stream>` | yes | A stream name. A table or view of the same name takes precedence. |
| `<alias>` | no | Qualifies the columns. |
| `WINDOW <window>` | no | Restricts a stream to the events of a window made with `CREATE WINDOW`. |

## Connectors {#connectors}

The two queries below need a REST service that serves a `customers` resource, so the page verifier does not run them.
They were run against a small test server that returns three objects with the keys `id`, `name` and `age`.

```sql no-run
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://host.docker.internal:8765' SCHEMA 'customers';
SELECT name FROM CONNECTOR crm.customers WHERE CAST(age AS Int64) > 26 ORDER BY name;
```

```text
name
-------
Bob
Charlie
(2 rows)
```

A connector can be the first source of a join with a table (here `segments` has the columns `name` and `segment`):

```sql no-run
SELECT c.name, s.segment
FROM CONNECTOR crm.customers c
LEFT JOIN segments s ON c.name = s.name
ORDER BY c.name;
```

```text
name     segment
-------  ----------
Alice    enterprise
Bob      smb
Charlie  NULL
(3 rows)
```

Column resolution:

- With an alias, or when the query has a join, every column of the resource is qualified as `alias.column`. Without
  an alias the prefix is the resource name.
- Connector columns are **text**. A comparison with a number does not convert: `WHERE age > 26` returns no rows, and
  a join of a text `id` to an `Int64` column matches nothing. Use `CAST(age AS Int64)`.
- A connector cannot be the right side of a `JOIN`. Wrap it in a derived table:
  `JOIN (SELECT name, age FROM CONNECTOR crm.customers) c ON ...`.

The type rules, `LIMIT` handling and connector errors are in
[Reading from a connector](/docs/data-integration/connectors/reading-from-a-connector).

## Streams {#streams}

A stream is read like a table. Its columns are `_offset` (position, from 0), `_ts` (time of the event, UTC) and
`payload` (the text that was appended), followed by one column for each top-level field of the JSON-object payloads.

```sql
CREATE DATABASE docs_stream_select;
USE docs_stream_select;
CREATE STREAM click_events;
INSERT INTO click_events VALUES ('{"user_id":1,"action":"view","amount":0}'), ('{"user_id":2,"action":"buy","amount":19.5}'), ('{"user_id":1,"action":"buy","amount":5}');
SELECT _offset, user_id, action, amount FROM click_events ORDER BY _offset;
```

```result
_offset  user_id  action  amount
-------  -------  ------  ------
0        1        view    0
1        2        buy     19.5
2        1        buy     5
(3 rows)
```

Aggregates work on the payload fields:

```sql
SELECT user_id, count(*) AS events, sum(amount) AS total FROM click_events GROUP BY user_id ORDER BY user_id;
```

```result
user_id  events  total
-------  ------  -----
1        2       5
2        1       19.5
(2 rows)
```

A stream joined to a table:

```sql
CREATE TABLE users (id Int64, name String);
INSERT INTO users VALUES (1, 'Ada'), (2, 'Bo');
SELECT u.name, e.action, e.amount FROM click_events e JOIN users u ON e.user_id = u.id ORDER BY e._offset;
```

```result
name  action  amount
----  ------  ------
Ada   view    0
Bo    buy     19.5
Ada   buy     5
(3 rows)
```

`WINDOW` limits the read to the events of a window, evaluated at the time of the query:

```sql
CREATE WINDOW last_hour TYPE SLIDING SIZE 1 HOUR;
SELECT count(*) AS recent_events FROM click_events WINDOW last_hour;
```

```result
recent_events
-------------
3
(1 row)
```

An event that lacks a field, or whose payload is not a JSON object, reads as `0` or an empty string in that column,
not as `NULL`:

```sql
INSERT INTO click_events VALUES ('heartbeat');
SELECT _offset, payload, user_id, action FROM click_events WHERE _offset = 3;
```

```result
_offset  payload    user_id  action
-------  ---------  -------  ------
3        heartbeat  0
(1 row)
```

Stream behaviour:

- Each query reads the events present when it runs; it does not wait for new ones.
- `WINDOW` applies only to the `FROM` stream, and `AS OF` cannot be used on a stream.

See [Streams](/docs/data-integration/streams) for column typing, window types and continuous processing.

## Errors {#errors}

```sql error="Unknown connector: nosuch"
SELECT * FROM CONNECTOR nosuch.customers;
```

```sql error="expected . after connector name"
SELECT * FROM CONNECTOR nosuch;
```

```sql error="Unknown column: nofield"
SELECT nofield FROM click_events;
```

```sql error="Unknown window: nosuch_window"
SELECT * FROM click_events WINDOW nosuch_window;
```

```sql error="WINDOW can only be used with a stream, and users is not one"
SELECT * FROM users WINDOW last_hour;
```

## See also {#see-also}

- [Connectors](/docs/data-integration/connectors)
- [Streams](/docs/data-integration/streams)
- [FROM](/docs/sql-reference/statements/select/from)
