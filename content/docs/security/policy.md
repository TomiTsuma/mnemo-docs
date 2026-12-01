---
title: "Policy"
sidebar_position: 12
description: "A row filter or column mask applied to a role."
doc_type: reference
---

The table must exist.

## Syntax {#syntax}

```syntax
CREATE POLICY <name> ON <table> FOR ROLE <role> USING <condition>
CREATE POLICY <name> ON <table> FOR ROLE <role> MASK COLUMN <column> WITH <expression>
SHOW POLICIES
DESCRIBE POLICY <name>
DROP POLICY <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE TABLE accounts (id Int64, region String) ENGINE = Memory;
CREATE ROLE analyst;
CREATE POLICY emea_only ON accounts FOR ROLE analyst USING region = 'EMEA';
SHOW POLICIES;
DESCRIBE POLICY emea_only;
```
