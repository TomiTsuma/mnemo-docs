---
title: "Secret"
sidebar_position: 13
description: "An encrypted value that is never shown again."
doc_type: reference
---

:::warning
Set `MNEMO_SECRET_KEY`. Without it secrets are encrypted with a key built into the program.
:::

## Syntax {#syntax}

```syntax
CREATE SECRET <name> VALUE '<value>'
SHOW SECRETS
DESCRIBE SECRET <name>
DROP SECRET <name>
```

## Example {#example}

```sql
CREATE DATABASE docs_e;
USE docs_e;
CREATE SECRET api_token VALUE 'example-token-value';
SHOW SECRETS;
DESCRIBE SECRET api_token;
DROP SECRET api_token;
```
