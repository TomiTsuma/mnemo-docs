---
title: "Project"
sidebar_position: 16
description: "A project inside an organization."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE PROJECT <project> IN ORGANIZATION <org> [PROPERTIES (...)]
USE PROJECT <project>
SHOW PROJECTS
DESCRIBE PROJECT <project>
DROP PROJECT <project>
```

## Example {#example}

```sql
CREATE ORGANIZATION acme PROPERTIES (tier = 'enterprise');
CREATE PROJECT marketing IN ORGANIZATION acme;
SHOW PROJECTS;
DESCRIBE PROJECT marketing;
```
