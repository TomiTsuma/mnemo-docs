---
title: "Audit log"
sidebar_position: 14
description: "The record of statements and authentication failures, and named retention definitions."
doc_type: reference
---

The server records activity whether or not you define one; administrators read it at `GET /v1/audit`. A named audit log is a catalog definition.

## Syntax {#syntax}

```syntax
CREATE AUDIT_LOG <name> RETENTION <n> DAYS
SHOW AUDIT_LOGS
DESCRIBE AUDIT_LOG <name>
DROP AUDIT_LOG <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE AUDIT_LOG security_events RETENTION 90 DAYS;
SHOW AUDIT_LOGS;
DESCRIBE AUDIT_LOG security_events;
```
