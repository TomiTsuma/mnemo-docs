---
title: "Recommendation"
sidebar_position: 14
description: "A recorded suggested action."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE RECOMMENDATION <name> ABOUT '<text>'
SHOW RECOMMENDATIONS
DESCRIBE RECOMMENDATION <name>
DROP RECOMMENDATION <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE RECOMMENDATION raise_stock ABOUT 'Raise stock before the holiday';
SHOW RECOMMENDATIONS;
DESCRIBE RECOMMENDATION raise_stock;
```
