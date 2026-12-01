---
title: "Authentication and sessions"
sidebar_position: 3
description: "Authentication and sessions in Mnemosyne."
doc_type: reference
---

## Authentication and sessions {#authentication}

Send HTTP Basic credentials, or log in once and send the token:

```bash
curl -d '{"username":"admin","password":"<password>"}' http://localhost:1143/v1/auth/login
# {"token": "<token>", "username": "admin", "status": "ok"}
curl -H "Authorization: Bearer <token>" http://localhost:1143/v1/auth/verify
# {"user": "admin", "role": "admin"}
```

`USE` applies to the credential that ran it: later requests with the same token (or the same Basic user) use that
database. Two clients sharing a credential share it. Prefer a token per client, or qualify names as
`database.table`. Statements are executed one at a time; a request that waits longer than
`MNEMO_LOCK_WAIT_SECONDS` gets `503`.
