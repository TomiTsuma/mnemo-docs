---
title: "Window"
sidebar_position: 13
description: "A named tumbling, sliding or session window definition."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE WINDOW [IF NOT EXISTS] <window> TYPE TUMBLING SIZE <duration>
CREATE WINDOW <window> TYPE SLIDING SIZE <duration> [SLIDE <duration>]
CREATE WINDOW <window> TYPE SESSION GAP <duration> [KEY <column>]
SHOW WINDOWS
DESCRIBE WINDOW <window>
DROP WINDOW <window>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE WINDOW per_minute TYPE TUMBLING SIZE 1 MINUTE;
CREATE WINDOW rolling TYPE SLIDING SIZE 4 SECONDS SLIDE 1 SECOND;
CREATE WINDOW visits TYPE SESSION GAP 30 SECONDS KEY user_id;
SHOW WINDOWS;
DESCRIBE WINDOW per_minute;
DROP WINDOW rolling;
```
