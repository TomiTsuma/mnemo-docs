---
title: "Role"
sidebar_position: 11
description: "A named set of privileges granted to users."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE ROLE [IF NOT EXISTS] <role>
GRANT <privilege> ON <table> TO {ROLE | USER} <name>
GRANT ROLE <role> TO USER <user>
REVOKE <privilege> ON <table> FROM {ROLE | USER} <name>
SHOW ROLES | SHOW GRANTS
DROP ROLE <role>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE accounts (id Int64, region String) ENGINE = Memory;
CREATE USER alice IDENTIFIED BY 'Example#Pass1';
CREATE ROLE analyst;
GRANT SELECT ON accounts TO ROLE analyst;
GRANT ROLE analyst TO USER alice;
SHOW ROLES;
REVOKE SELECT ON accounts FROM ROLE analyst;
```
