---
title: "REST connector"
sidebar_label: "REST connector"
sidebar_position: 3
description: "The REST connector reads JSON arrays from an HTTP endpoint and exports table rows to it: properties, request format, response format and limits."
doc_type: reference
---

`TYPE REST` is the connector that does real work. It talks plain HTTP to a base URL: it reads a resource with `GET`,
exports rows with `POST` or `PUT`, and sends an API key or a bearer token if the connector is configured with one.
It is the only connector type whose [read](/docs/data-integration/connectors/reading-from-a-connector),
[export](/docs/data-integration/connectors/export-to-a-connector),
[test and discovery](/docs/data-integration/connectors/test-and-discover) operations are implemented.

## Syntax {#syntax}

```syntax
CREATE CONNECTOR [IF NOT EXISTS] <name> TYPE REST
    BASE_URL '<scheme>://<host>[:<port>][/<path>]'
    [AUTH API_KEY API_KEY '<key>' | AUTH OAUTH2 TOKEN '<token>' | AUTH JWT TOKEN '<token>']
    [SCHEMA '<resource>[, <resource> ...]']
    [RESOURCES '<resource>[, <resource> ...]']
```

## Properties {#properties}

| Property | Required | Default | Meaning |
|---|---|---|---|
| `BASE_URL` | required | | The URL every request starts from. It must contain `://`. A trailing `/` is removed before a resource is appended. If no port is given the port is 80, or 443 when the URL starts with `https://`. |
| `AUTH` | optional | `ANONYMOUS` | `API_KEY` sends the `API_KEY` property in the `X-API-Key` header. `OAUTH2` and `JWT` send the `TOKEN` property as `Authorization: Bearer <token>`. Other methods are recorded and send nothing. |
| `API_KEY` | with `AUTH API_KEY` | | The key. Without `AUTH API_KEY`, the property is stored and not sent. May refer to a [stored secret](/docs/data-integration/connectors/secrets-and-connectors). |
| `TOKEN` | with `AUTH OAUTH2` or `AUTH JWT` | | The bearer token. May refer to a stored secret. |
| `SCHEMA` | optional | | A comma-separated list of resource names returned by [`DISCOVER SCHEMA`](/docs/data-integration/connectors/test-and-discover). It takes precedence over `RESOURCES`. |
| `RESOURCES` | optional | | The same list, used when `SCHEMA` is not set. |

Other properties (for example `TIMEOUT`, `HEADERS` or `RETRIES`) are accepted by `CREATE CONNECTOR` and ignored:
the REST connector has no setting for headers, retries, pagination or timeouts.

A path prefix belongs in `BASE_URL`. With `BASE_URL 'http://host:8000/v1/'` the resource `customers` is
requested as `/v1/customers`.

## How requests are made {#requests}

| Operation | Request | Success |
|---|---|---|
| [`TEST CONNECTOR`](/docs/data-integration/connectors/test-and-discover) | `GET <BASE_URL>` (the base URL itself) | any 2xx status; the body is not looked at |
| [`SELECT ... FROM CONNECTOR c.r`](/docs/data-integration/connectors/reading-from-a-connector) | `GET <BASE_URL>/r` | any 2xx status and a JSON array of objects |
| [`EXPORT ... MODE APPEND`](/docs/data-integration/connectors/export-to-a-connector) | `POST <BASE_URL>/r`, `Content-Type: application/json`, body is a JSON array | any 2xx status |
| [`EXPORT ... MODE OVERWRITE`](/docs/data-integration/connectors/export-to-a-connector) | `PUT <BASE_URL>/r`, same body | any 2xx status |
| [`DISCOVER SCHEMA`](/docs/data-integration/connectors/test-and-discover) | none when `SCHEMA` or `RESOURCES` is set; otherwise `GET <BASE_URL>` | the property's list, or the top-level keys of a JSON object body |

Timeouts are fixed: 5 seconds to connect and 5 seconds to wait for a response for `TEST`, `SELECT` and `DISCOVER`;
5 seconds to connect and 30 seconds for the response of an export. There is no retry. The connection is plain HTTP:
an `https://` URL is not negotiated as TLS (the driver connects to port 443 and speaks HTTP, and a TLS server
answers with an error such as `REST connector: HTTP 400`), so use an `http://` endpoint, or put a TLS-terminating
proxy in front of the service and point the connector at the proxy's plain-HTTP side.

Any response outside 2xx is an error that names the status: `REST connector: HTTP 404`. If no response arrives
(connection refused, host not found, timeout) the error is `REST connector: HTTP request failed`.

## What the connector reads {#response-format}

The body of a `GET` must be a JSON array whose elements are objects:

```json
[
  {"id": 1, "name": "Alice", "age": 25},
  {"id": 2, "name": "Bob",   "age": 30}
]
```

Mnemosyne turns that into rows with these rules, all verified against a running server:

- **Columns come from the first object**: its keys, sorted alphabetically (byte order). `SELECT *` returns the
  columns in that order, not the order in the document. Keys that appear only in later objects are dropped.
  A key that the first object has and a later object lacks gives an empty string for that row.
- **Every column is a string**, whatever the JSON type. `25` becomes the text `25`, `true` becomes `true`, and
  `null` becomes the four-character text `null` (a missing key is the empty string, which is different). Comparisons
  and arithmetic on these columns need a `CAST`; see [Reading from a connector](/docs/data-integration/connectors/reading-from-a-connector#types).
- **An empty array** `[]` is zero rows and zero columns.
- **Flat objects only.** A value that is itself an array or an object is not supported: a row with a nested array or
  object makes the read fail with `REST connector: expected string in JSON`.
- **Strings are read by a small parser.** A backslash in a JSON string is dropped and the next character is kept
  as it is, so `\"` reads as `"` but `\n` reads as the letter `n` and `\u00e9` reads as the text `u00e9`. Send
  non-ASCII characters as UTF-8 text rather than as `\u` escapes.
- A body that is not an array fails with `REST connector: expected JSON array response`, and an array that contains
  something other than objects fails with `REST connector: expected JSON object in array`.

## What the connector writes {#request-format}

An export sends the table's rows as one JSON array with one object per row, keys in table column order:

```json
[{"id":1,"name":"Alice","age":25},{"id":2,"name":"Bob","age":30}]
```

Integers and floating-point numbers are JSON numbers (`NaN` and infinities become `null`), strings are JSON strings
with `"`, `\`, newline, carriage return, tab and control characters escaped, and a null value is `null`. A `Date`
column is sent as a number of days since 1970-01-01 and a `DateTime` column as a number of seconds since the Unix
epoch. The details, and what happens for an empty table, are on the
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

A connector whose server is not there fails with the message below. Nothing is retried, and the failure is counted
in the connector's metrics:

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

- Plain HTTP only; no TLS, no client certificates, no custom headers, no query-string or pagination support.
- Authentication is limited to the `X-API-Key` header and bearer tokens. `USERNAME_PASSWORD` is recorded and sends
  no credentials.
- Flat JSON objects only; every column read is a string; `\n` and `\u` escapes in strings are not decoded.
- Timeouts and retries are not configurable.
- Resource names are single identifiers: a resource such as `v2/customers` cannot be written in
  `FROM CONNECTOR`. Put the prefix in `BASE_URL`.

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [Reading from a connector](/docs/data-integration/connectors/reading-from-a-connector)
- [Exporting to a connector](/docs/data-integration/connectors/export-to-a-connector)
- [Secrets and connectors](/docs/data-integration/connectors/secrets-and-connectors)
