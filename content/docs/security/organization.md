---
title: "Organization"
sidebar_position: 15
description: "The top level of tenancy."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE ORGANIZATION <org> [PROPERTIES (...)]
USE ORGANIZATION <org>
SHOW ORGANIZATIONS
DESCRIBE ORGANIZATION <org>
DROP ORGANIZATION <org>
```

## Example {#example}

```sql
CREATE ORGANIZATION acme PROPERTIES (tier = 'enterprise');
SHOW ORGANIZATIONS;
DESCRIBE ORGANIZATION acme;
USE ORGANIZATION acme;
```
