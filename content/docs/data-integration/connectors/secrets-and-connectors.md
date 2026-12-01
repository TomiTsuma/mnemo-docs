---
title: "Secrets and connectors"
sidebar_label: "Secrets and connectors"
sidebar_position: 11
description: "Refer to a stored secret from a connector, and know where credentials are masked and where they are stored in plain text."
doc_type: howto
---

A connector needs a credential to talk to a protected service. You can write the credential into the connector
definition, or store it as a [secret](/docs/security) and refer to it by name. A reference is the better choice: the
secret is encrypted on disk, and the connector definition holds only its name.

## Refer to a secret {#refer}

Create the secret, then write `'SECRET <name>'`, **as one quoted string**, as the value of `API_KEY` (with
`AUTH API_KEY`) or `TOKEN` (with `AUTH OAUTH2` or `AUTH JWT`):

```sql
CREATE SECRET orders_api_key VALUE 'k-live-777';
CREATE CONNECTOR orders_api TYPE REST BASE_URL 'http://orders.example.com' AUTH API_KEY API_KEY 'SECRET orders_api_key';
CREATE CONNECTOR partner_api TYPE REST BASE_URL 'http://partner.example.com' AUTH OAUTH2 TOKEN 'SECRET orders_api_key';
DESCRIBE CONNECTOR orders_api;
```

```result
field         value
------------  ---------------------------
name          orders_api
type          REST
status        ACTIVE
auth          API_KEY
API_KEY       ***
BASE_URL      http://orders.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(7 rows)
```

`SHOW SECRETS` never returns the value:

```sql
SHOW SECRETS;
```

```result
name            value
--------------  --------
orders_api_key  ********
(1 row)
```

## How a reference is resolved {#resolution}

The lookup happens when a request is sent, not when the connector is created.

| `API_KEY` or `TOKEN` value | What is sent |
|---|---|
| `'SECRET <name>'`, secret exists | the secret's value |
| `'SECRET <name>'`, no such secret (never created, or dropped) | **the literal text** `SECRET <name>` |
| `'<name>'` that happens to equal a secret's name | the secret's value |
| any other text | the text itself |

`SECRET` must be upper case and followed by exactly one space.

:::warning[A missing secret is not an error]
`CREATE CONNECTOR` does not check that the secret exists, and neither does the request. If the secret is missing, the
service receives the words `SECRET orders_api_key` as the credential. The symptom is an authentication failure from
the service (for example `REST connector: HTTP 401`). A service that does not check the credential accepts the request,
and `TEST CONNECTOR` reports success. Check `SHOW SECRETS` after creating or dropping a secret.
:::

:::note[A literal credential can collide with a secret name]
Because a bare value that matches a secret's name is replaced by that secret, do not give secrets names that could
also be a literal key.
:::

Because the lookup is made for every request, replacing a secret (drop it and create it again under the same name)
changes what the connector sends from the next request on, with no `ALTER CONNECTOR`.

These headers were captured from an HTTP server receiving `TEST CONNECTOR` calls from a live Mnemosyne server. The
secret `orders_api_key` held `k-live-777`; `missing_one` did not exist. The capture is not reproduced by the page
verifier, which has no HTTP service to call.

| Connector definition | Header received |
|---|---|
| `AUTH API_KEY API_KEY 'SECRET orders_api_key'` | `X-API-Key: k-live-777` |
| `AUTH API_KEY API_KEY 'orders_api_key'` | `X-API-Key: k-live-777` |
| `AUTH API_KEY API_KEY 'SECRET missing_one'` | `X-API-Key: SECRET missing_one` |
| `AUTH API_KEY API_KEY 'plain-key'` | `X-API-Key: plain-key` |
| `AUTH OAUTH2 TOKEN 'SECRET orders_api_key'` | `Authorization: Bearer k-live-777` |
| `AUTH JWT TOKEN 'jwt.abc.def'` | `Authorization: Bearer jwt.abc.def` |
| `AUTH USERNAME_PASSWORD USER 'u' PASSWORD 'p'` | no credential header |
| `API_KEY 'k-no-auth'` without `AUTH API_KEY` | no credential header |
| `AUTH API_KEY API_KEY 'SECRET orders_api_key'` after `DROP SECRET` | `X-API-Key: SECRET orders_api_key` |

### Only the REST connector resolves secrets {#types}

References are resolved by the [REST connector](/docs/data-integration/connectors/rest-connector) for `API_KEY` and
`TOKEN` only. You can write `PASSWORD 'SECRET db_password'` on a
[PostgreSQL connector](/docs/data-integration/connectors/postgres-connector), or a reference in an
[S3 connector](/docs/data-integration/connectors/s3-connector)'s keys, and it is stored as text. Nothing resolves it,
because those types do not connect.

## Where credentials are visible {#visibility}

| Place | Literal credential in the connector | Secret reference |
|---|---|---|
| `DESCRIBE CONNECTOR` | `***` for `PASSWORD`, `API_KEY`, `SECRET_KEY`, `ACCESS_KEY`, `TOKEN`, `SECRET` | `***` |
| `SHOW CONNECTORS`, `STATUS`, `METRICS`, `CAPABILITIES` | not shown | not shown |
| Secret store (`secrets.json` in the catalog directory) | not used | the value is encrypted |
| DDL journal (`ddl_journal.log` in the catalog directory) | **plain text** | only the secret's name |
| Audit log (`audit_log.jsonl`) | `***` after `PASSWORD`, `API_KEY`, `SECRET_KEY`, `ACCESS_KEY`; **`TOKEN` is plain text** | only the secret's name |

:::warning[Literal credentials are written to disk]
The statement text of `CREATE CONNECTOR` and `ALTER CONNECTOR` is kept in the DDL journal exactly as written, so
that the connector can be rebuilt after a restart. A literal password, key or token is readable by anyone who can
read the catalog directory. A literal `TOKEN` is also readable in the audit log. Use secret references for `API_KEY`
and `TOKEN`, and protect the catalog directory.
:::

Secrets are encrypted with a key taken from the `MNEMO_SECRET_KEY` environment variable. If the variable is not set,
the server uses a default key that is built into the program, so set it in any real deployment. See
[security](/docs/security) for the secret statements.

## Errors {#errors}

The reference must be quoted. Without quotes the statement does not parse, and no connector is created:

```sql error="Parser: expected table name"
CREATE CONNECTOR unquoted TYPE REST BASE_URL 'http://orders.example.com' AUTH API_KEY API_KEY SECRET orders_api_key;
```

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [REST connector](/docs/data-integration/connectors/rest-connector)
- [Security](/docs/security)
