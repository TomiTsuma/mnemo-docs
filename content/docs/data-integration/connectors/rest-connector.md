---
title: "REST connector"
sidebar_label: "REST connector"
sidebar_position: 3
description: "The REST connector reads JSON from an HTTP or HTTPS API and exports table rows to it: response shapes, parameters, authentication, pagination, retries and limits."
doc_type: reference
---

`TYPE REST` connects to an HTTP or HTTPS API. It reads a resource with `GET`, finds the rows in the JSON response,
follows pagination, and exports rows with `POST` or `PUT`.

## Syntax {#syntax}

```syntax
CREATE CONNECTOR [IF NOT EXISTS] <name> TYPE REST
    BASE_URL '<scheme>://<host>[:<port>][/<path>]'
    [<property> '<value>' ...]

SELECT ... FROM CONNECTOR <name>.<resource>[(<param> => <value> [, ...])]
```

Property names with a value that has spaces or punctuation take a quoted string.

## Properties {#properties}

| Property | Default | Meaning |
|---|---|---|
| `BASE_URL` | required | The URL every request starts from. `http://` or `https://`. |
| `SCHEMA`, `RESOURCES` | | Comma-separated resource names returned by `DISCOVER SCHEMA`. `SCHEMA` wins. |
| `ROOT` | | Dotted path to the rows in the response. See [response shapes](#response-format). |
| `NESTED` | flatten | `'json'` keeps a nested value as JSON text in one column. |
| `PARAMS` | | Fixed query string for every request, for example `'format=geojson&limit=100'`. |
| `HEADERS` | | Fixed headers separated by `;`: `'Accept: application/json; X-Tenant: acme'`. |
| `RESOURCE_<NAME>` | | Maps resource `<name>` to a path and fixed query. |
| `AUTH_STYLE` and credentials | | See [authentication](#authentication). |
| `PAGINATION` and its settings | none | See [pagination](#pagination). |
| `TIMEOUT_CONNECT` | 5 | Seconds to wait for the connection. |
| `TIMEOUT_READ` | 5 (30 for export) | Seconds to wait for the response. |
| `RETRIES` | 0 | Extra tries after a retryable failure. |
| `BACKOFF` | 200 | Milliseconds before the first retry, doubled each time, at most 10 seconds. |
| `REDIRECTS` | 5 | Redirects followed per request. |
| `VERIFY_TLS` | true | `'false'` turns certificate verification off. Unsafe. |

`ROOT`, `NESTED` and the pagination properties can be set for one resource only by adding its name
(`ROOT_QUAKES`), which wins over the connector-wide value.

## Requests {#requests}

A resource name is appended to `BASE_URL` as the path. For a longer path or a fixed query, name it with
`RESOURCE_<NAME>`. Arguments in the query are percent-encoded and added for that read:

```sql no-run
CREATE CONNECTOR usgs TYPE REST BASE_URL 'https://earthquake.usgs.gov'
    RESOURCE_QUAKES '/fdsnws/event/1/query?format=geojson' ROOT_QUAKES 'features';
SELECT * FROM CONNECTOR usgs.quakes(starttime => '2026-01-01', endtime => '2026-01-02', minmagnitude => 5);
```

| Operation | Request |
|---|---|
| `TEST CONNECTOR` | `GET <BASE_URL>` |
| `SELECT ... FROM CONNECTOR c.r` | `GET <BASE_URL>/r`, once per page |
| `EXPORT ... MODE APPEND` | `POST <BASE_URL>/r` with a JSON array |
| `EXPORT ... MODE OVERWRITE` | `PUT <BASE_URL>/r` with a JSON array |

## HTTPS {#https}

For an `https://` URL the certificate and host name are verified against the operating system's trusted
authorities. `VERIFY_TLS 'false'` skips the check, for a private authority; the connection can then be intercepted.

## Response shapes {#response-format}

The response must be JSON. The rows are the elements of an array of objects:

- A top-level array needs no `ROOT`.
- A wrapped response (`{"data": [...]}`, GeoJSON `{"features": [...]}`) needs `ROOT`. Without it the statement fails
  and names the arrays it found. A `ROOT` that points at a single object gives one row.
- **Columns are every key that any row has**, sorted by name.
- Nested objects and arrays become dotted columns (`geometry.coordinates.0`), unless `NESTED 'json'`.
- **Every column is a `String`.** A number keeps the text it arrived with. A JSON `null` and a missing key are the
  empty string. String escapes, including `\u` escapes, are decoded.
- A response that is not valid JSON, or is nested more than 200 levels deep, is refused.

## Authentication {#authentication}

The credential is `API_KEY`, `TOKEN` or `PASSWORD`, and each may name a
[stored secret](/docs/data-integration/connectors/secrets-and-connectors).

| `AUTH_STYLE` | Sent as | Other properties |
|---|---|---|
| `header` | a header whose value is the credential | `AUTH_HEADER` (default `X-API-Key`) |
| `bearer` | `Authorization: Bearer <credential>` | |
| `query` | a query parameter | `AUTH_PARAM` (default `api_key`) |
| `basic` | HTTP Basic | `USERNAME`; the credential is the password |

Without `AUTH_STYLE`, `API_KEY` uses `header`, `TOKEN` uses `bearer` and `USERNAME` uses `basic`.

## Pagination {#pagination}

With `PAGINATION` a read fetches every page and returns the rows together.

| `PAGINATION` | How the next page is asked for | Stops when |
|---|---|---|
| `offset` | `LIMIT_PARAM` (`limit`) and `OFFSET_PARAM` (`offset`) | a page has fewer than `PAGE_SIZE` rows |
| `page` | `LIMIT_PARAM` and `PAGE_PARAM` (`page`), from `START_PAGE` (1) | a page has fewer than `PAGE_SIZE` rows |
| `cursor` | `CURSOR_PARAM` (`cursor`) set to the value at `NEXT_PATH` (`next_cursor`) | `NEXT_PATH` is missing, null or empty |
| `next_url` | the URL at `NEXT_PATH` (`next`) | `NEXT_PATH` is missing, null or empty |
| `link` | the `rel="next"` URL of the `Link` header | there is none |

`PAGE_SIZE` defaults to 100. `LIMIT n` on the query stops once `n` rows are in. A next URL must be on the
connector's host, so credentials are never sent elsewhere. A read that reaches `MAX_PAGES` (100) with pages left
fails rather than returning part of the data.

## Retries and redirects {#resilience}

- Retried: HTTP 429, 500, 502, 503, 504, and a connection that failed, timed out or dropped. A `Retry-After` of at
  most 30 seconds replaces the back-off.
- Not retried: 401 and 403 (`authentication failed`) and every other 4xx.
- An export is retried only when the server cannot have acted on it: 429, 503, or no connection.
- Redirects are followed only to the same host; an export follows only 307 and 308.

## What the connector writes {#request-format}

An export sends the rows as one JSON array, keys in table column order:

```json
[{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30}]
```

Numbers are JSON numbers (`NaN` and infinities become `null`). `Date` and `DateTime` values are ISO text
(`"2025-03-01"`, `"2025-03-01 13:45:10"`). Details are on the
[export page](/docs/data-integration/connectors/export-to-a-connector).

## Examples {#examples}

Connectors that exercise each authentication variant. Only the definition is stored here, nothing is contacted:

```sql
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://crm.example.com/api/' SCHEMA 'customers, orders';
CREATE CONNECTOR billing TYPE REST BASE_URL 'http://billing.example.com' AUTH API_KEY API_KEY 'k-123';
CREATE CONNECTOR partner TYPE REST BASE_URL 'http://partner.example.com' AUTH JWT TOKEN 'eyJhbGciOi.payload.signature';
DESCRIBE CONNECTOR partner;
```

```result
field         value
------------  ---------------------------
name          partner
type          REST
status        ACTIVE
auth          JWT
TOKEN         ***
BASE_URL      http://partner.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(7 rows)
```

`SCHEMA` (or `RESOURCES`) is how you tell Mnemosyne which resources a REST service offers. Whitespace is removed from
the list, so spaces after the commas are fine:

```sql
DISCOVER SCHEMA FROM CONNECTOR crm;
```

```result
resource
---------
customers
orders
(2 rows)
```

A connector whose server is not there fails with the message below, and the failure is counted in the connector's
metrics:

```sql error="REST connector: HTTP request failed"
CREATE CONNECTOR offline TYPE REST BASE_URL 'http://127.0.0.1:1';
SELECT * FROM CONNECTOR offline.customers;
```

A `BASE_URL` without `://` is accepted by `CREATE CONNECTOR` and rejected when it is used:

```sql
CREATE CONNECTOR malformed TYPE REST BASE_URL 'crm.example.com';
TEST CONNECTOR malformed;
```

```result
name       ok     latency_ms  message
---------  -----  ----------  ---------------------------
malformed  false  0           REST connector: invalid URL
(1 row)
```

A port that is not a number is also accepted when the connector is created. Using the connector then fails with a
low-level message:

```sql error="stoi"
CREATE CONNECTOR badport TYPE REST BASE_URL 'http://crm.example.com:abc';
TEST CONNECTOR badport;
```

## Trying it without an external system {#mock-server}

The fastest way to see a REST connector work is a throwaway HTTP server on your machine. This script serves one
resource, `/customers`, accepts `POST` (append) and `PUT` (replace) on any path, answers `503` for `/rejects`,
and prints every write it receives:

```python
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

store = {
    "/customers": [
        {"id": 1, "name": "Alice", "age": 25},
        {"id": 2, "name": "Bob", "age": 30},
        {"id": 3, "name": "Charlie", "age": 35},
    ],
}


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/":
            self.reply(200, {"status": "ok"})
        elif self.path in store:
            self.reply(200, store[self.path])
        else:
            self.reply(404, {"error": "not found"})

    def write(self, method):
        raw = self.rfile.read(int(self.headers.get("Content-Length", "0")))
        print(method, self.path, self.headers.get("Content-Type"), raw.decode(), flush=True)
        if self.path == "/rejects":
            return self.reply(503, {"error": "unavailable"})
        rows = json.loads(raw)
        store[self.path] = store.get(self.path, []) + rows if method == "POST" else rows
        self.reply(200, {"ok": True})

    def do_POST(self):
        self.write("POST")

    def do_PUT(self):
        self.write("PUT")

    def log_message(self, *args):
        pass


ThreadingHTTPServer(("0.0.0.0", 8000), Handler).serve_forever()
```

Run it with `python3 mock_rest.py`. The Mnemosyne server in the Docker image reaches your machine as
`host.docker.internal` (Docker Desktop provides that name; on a Linux engine start the container with
`--add-host=host.docker.internal:host-gateway`), so the connector is:

```sql no-run
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://host.docker.internal:8000';
```

These examples are shown with `no-run` because the page verifier starts a fresh server with nothing listening on the
host. The statements and outputs on the [reading](/docs/data-integration/connectors/reading-from-a-connector) and
[export](/docs/data-integration/connectors/export-to-a-connector) pages were produced by running exactly this
script against a live server.

:::note[A connector cannot point at the server it runs in]
A `REST` connector whose `BASE_URL` is the Mnemosyne server's own HTTP address does not work: while the statement that
uses the connector is running, the server does not answer the connector's request, so the call ends after the
5-second read timeout with `REST connector: HTTP request failed`. Point connectors at other services.
:::

## Limitations {#limitations}

- No client certificates, and no OAuth token refresh: supply a current token.
- Every column read is a `String`, and a response is held in memory.
- A resource written without quotes is a single identifier; use `RESOURCE_<NAME>` for a longer path.

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [Reading from a connector](/docs/data-integration/connectors/reading-from-a-connector)
- [Exporting to a connector](/docs/data-integration/connectors/export-to-a-connector)
- [Secrets and connectors](/docs/data-integration/connectors/secrets-and-connectors)
