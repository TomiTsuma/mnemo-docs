---
title: "Monitor"
sidebar_position: 18
description: "A catalog record of something to check at an interval."
doc_type: reference
---

This object is a **definition stored in the catalog**. No statement in this release reads it to change how queries run, so creating it records intent and metadata only. To act on a threshold, use an [alert](./alert.md).

## Syntax {#syntax}

```syntax
CREATE MONITOR <name> TARGET <target> INTERVAL <n> SECONDS
SHOW MONITORS
DESCRIBE MONITOR <name>
DROP MONITOR [IF EXISTS] <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE MONITOR cluster_health TARGET production INTERVAL 30 SECONDS;
SHOW MONITORS;
DESCRIBE MONITOR cluster_health;
```
