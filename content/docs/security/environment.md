---
title: "Environment"
sidebar_position: 17
description: "An environment, such as production, inside a project."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE ENVIRONMENT <env> IN PROJECT <project> TYPE <type>
USE ENVIRONMENT <env>
SHOW ENVIRONMENTS
DESCRIBE ENVIRONMENT <env>
DROP ENVIRONMENT <env>
```

## Example {#example}

```sql
CREATE ORGANIZATION acme PROPERTIES (tier = 'enterprise');
CREATE PROJECT marketing IN ORGANIZATION acme;
CREATE ENVIRONMENT marketing_prod IN PROJECT marketing TYPE PROD;
SHOW ENVIRONMENTS;
DESCRIBE ENVIRONMENT marketing_prod;
```
