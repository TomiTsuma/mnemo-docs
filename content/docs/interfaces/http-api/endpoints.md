---
title: "Endpoints"
sidebar_position: 4
description: "Endpoints in Mnemosyne."
doc_type: reference
---

## Endpoints {#endpoints}

| Method and path | Purpose |
|---|---|
| `GET /ping` | Liveness; answers `Ok.` (no credentials) |
| `GET`, `POST /query` | Run a statement |
| `POST /v1/auth/login` | Get a session token (also `/login`) |
| `GET /v1/auth/verify` | Who am I |
| `POST /v1/auth/secure_mode` | Turn authentication on or off (administrators), body `{"enabled": true}` |
| `GET /v1/audit` | Audit log (administrators) |
| `GET /status` | Version and node status, plain text |
| `GET /metrics` | Query counters as JSON |
| `GET /settings` | Current settings |
| `GET /databases` | Database names |
| `GET /tables/<database>` | Table names |
| `GET /schema/<database>/<table>` | Columns and types |
| `GET /nodes`, `POST /nodes/register`, `POST /nodes/heartbeat` | Node registry |
| `POST /webhooks/...` | Fire a webhook pipeline trigger |
| `GET /v1/visualizations`, `/v1/visualizations/<name>`, `/v1/dashboards/<name>` | Chart definitions |
| `/v1/ask` | Plain-language question, see [`ASK`](/docs/decision-intelligence/forecasting#ask) |
| `/v1/decisions/...` | Decision actions |
| `GET /v1/search`, `POST /v1/search/query` | [Search](/docs/data-integration/search) |
| `/v1/collections/<name>/documents`, `/v1/search/<name>/documents` | Add documents to a search collection |
