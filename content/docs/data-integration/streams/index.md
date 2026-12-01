---
title: "Streams"
sidebar_label: "Streams"
sidebar_position: 3
description: "Append events to a stream, consume them with consumer groups, query them, window them and process them continuously."
doc_type: reference
---

A **stream** is an ordered log of events stored under a **topic**. Each event is a string, usually a JSON object.
A **consumer group** remembers how far it has read. `PUBLISH` names the **topic**; `SUBSCRIBE`, `SELECT` and the other
statements name the stream that reads it.

## Create topics, streams and groups {#create}

```syntax
CREATE TOPIC [IF NOT EXISTS] <topic> [PARTITIONS <n>] [RETAIN <n> DAYS]
CREATE STREAM [IF NOT EXISTS] <stream> [TOPIC <topic>] [RETAIN <n> DAYS]
CREATE CONSUMER_GROUP [IF NOT EXISTS] <group>
SHOW TOPICS | SHOW STREAMS | SHOW CONSUMER_GROUPS | SHOW STREAM_METRICS
DESCRIBE {TOPIC | STREAM | CONSUMER_GROUP} <name>
DROP {TOPIC | STREAM | CONSUMER_GROUP} [IF EXISTS] <name>
```

## Publish and subscribe {#publish-subscribe}

```syntax
PUBLISH <topic> VALUES ('<event>') [, ...]
SUBSCRIBE <stream> [CONSUMER_GROUP <group>] [LIMIT <n>] [MANUAL]
COMMIT STREAM <stream> CONSUMER_GROUP <group> OFFSET <n>
```

Without `MANUAL`, delivering an event moves the group's offset, so delivery is **at most once**. With `MANUAL` the
offset moves only on `COMMIT`, which gives **at least once** delivery: a consumer that fails before committing
receives the same events again. An offset only moves forward and not past the end of the stream. `LIMIT 0` is a
syntax error.

```sql
CREATE DATABASE docs_stream;
USE docs_stream;
CREATE TOPIC payment_events PARTITIONS 1 RETAIN 7 DAYS;
CREATE STREAM payments TOPIC payment_events;
CREATE CONSUMER_GROUP billing;
PUBLISH payment_events VALUES ('{"user_id":1,"amount":50}');
PUBLISH payment_events VALUES ('{"user_id":2,"amount":250}');
SUBSCRIBE payments CONSUMER_GROUP billing LIMIT 10 MANUAL;
```

Running the same `SUBSCRIBE ... MANUAL` again returns the same events. After a commit they are not delivered again:

```sql
COMMIT STREAM payments CONSUMER_GROUP billing OFFSET 2;
SUBSCRIBE payments CONSUMER_GROUP billing LIMIT 10;
```

```result
offset  payload
------  -------
(0 rows)
```

## Replay {#replay}

```syntax
REPLAY STREAM <stream> FROM '<time>' [TO '<time>'] [CONSUMER_GROUP <group>] [LIMIT <n>]
```

`REPLAY` reads events again by publish time. With a consumer group it positions that group.

```sql
REPLAY STREAM payments FROM '2000-01-01' LIMIT 1;
```

```sql error
REPLAY STREAM payments FROM 'yesterday';
```

```result
Error: Exception: Parser: invalid time 'yesterday'; expected 'YYYY-MM-DD' or 'YYYY-MM-DD HH:MM:SS' (UTC)
```

## Query a stream with SELECT {#select}

A stream can be read like a table. The columns are the keys of the JSON events. Reading does not move any offset.

```sql
SELECT user_id, SUM(amount) AS total FROM payments GROUP BY user_id ORDER BY user_id;
```

```result
user_id  total
-------  -----
1        50
2        250
(2 rows)
```

## Windows {#windows}

```syntax
CREATE WINDOW [IF NOT EXISTS] <window> TYPE TUMBLING SIZE <duration>
CREATE WINDOW <window> TYPE SLIDING SIZE <duration> [SLIDE <duration>]
CREATE WINDOW <window> TYPE SESSION GAP <duration> [KEY <column>]
SHOW WINDOWS | DESCRIBE WINDOW <window> | DROP WINDOW <window>
```

`SIZE` must be positive, `SLIDE` cannot exceed `SIZE`, a session window takes `GAP` and no `SIZE`.

```sql
CREATE WINDOW per_minute TYPE TUMBLING SIZE 1 MINUTE;
CREATE WINDOW visits TYPE SESSION GAP 30 SECONDS KEY user_id;
SHOW WINDOWS;
```

```result
name        type      size_seconds  slide_seconds  gap_seconds  key
----------  --------  ------------  -------------  -----------  -------
per_minute  TUMBLING  60            0              0
visits      SESSION   0             0              30           user_id
(2 rows)
```

```sql error
CREATE WINDOW bad TYPE SLIDING SIZE 5 SECONDS SLIDE 10 SECONDS;
```

```result
Error: Exception: SLIDE cannot be longer than SIZE: events in between would be in no window
```

## Stream processors {#processors}

A stream processor is a stored `SELECT` over a stream. Each `RUN` handles only the events that arrived since the
previous run. With `INTO` the rows are appended to a table, otherwise they are returned.

```syntax
CREATE STREAM_PROCESSOR [IF NOT EXISTS] <name> [INTO <table>] AS SELECT ... FROM <stream> [WHERE ...]
RUN STREAM_PROCESSOR <name>
SHOW STREAM_PROCESSORS | DESCRIBE STREAM_PROCESSOR <name> | DROP STREAM_PROCESSOR <name>
```

```sql
CREATE TABLE large_payments (user_id Int64, amount Int64) ENGINE = Memory;
CREATE STREAM_PROCESSOR flag_large INTO large_payments AS SELECT user_id, amount FROM payments WHERE amount > 100;
RUN STREAM_PROCESSOR flag_large;
SELECT * FROM large_payments;
```

```result
user_id  amount
-------  ------
2        250
(1 row)
```

## See also {#see-also}

- [Pipeline triggers](../pipelines/index.md#triggers) start a pipeline when a stream receives events.
