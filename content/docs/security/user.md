---
title: "User"
sidebar_position: 10
description: "An identity that can authenticate."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE USER [IF NOT EXISTS] <user> [IDENTIFIED BY '<password>']
SHOW USERS
DESCRIBE USER <user>
DROP USER <user>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE USER alice IDENTIFIED BY 'Example#Pass1';
SHOW USERS;
DESCRIBE USER alice;
DROP USER alice;
```
