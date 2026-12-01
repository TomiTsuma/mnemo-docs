---
title: "HTTP errors"
sidebar_position: 2
description: "HTTP errors in Mnemosyne."
doc_type: reference
---

## Errors {#errors}

```json
{ "error": "Analysis error: Unknown table: nope\n", "status_code": 400 }
```

| Status | Meaning |
|---|---|
| `400` | Syntax, type, column, function or data error, including analysis errors |
| `401` | Missing or invalid credentials |
| `403` | The user lacks the privilege |
| `404` | Unknown database or table |
| `409` | The object is still referenced (dependency conflict) |
| `413` | Request too large |
| `422` | Not enough data to answer |
| `500` | Any other server error |
| `503` | The server stayed busy with another statement past the lock wait |
