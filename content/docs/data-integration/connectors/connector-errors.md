---
title: "Connector errors"
sidebar_label: "Errors"
sidebar_position: 12
description: "Every error message a connector statement can produce, what causes it and how to fix it."
doc_type: reference
---

The messages below are what the server returns. In the HTTP API they appear in the `error` field, most with the prefix
`Exception: `. Replace the words in angle brackets with your names. A failed `TEST CONNECTOR` is usually not an
error: it returns `ok` = `false` with the message in the `message` column (see
[TEST CONNECTOR](/docs/data-integration/connectors/test-and-discover)).

## Defining connectors {#definition}

| Message | Cause | Fix |
|---|---|---|
| `Parser: expected TYPE after connector name` | `TYPE` is missing. | `CREATE CONNECTOR <name> TYPE <type> ...` |
| `Unknown connector type: <type>` | Not `REST`, `POSTGRES`, `POSTGRESQL` or `S3`. | Use a supported type. |
| `Unknown auth method: <word>` | The `AUTH` word is not recognised. | See [authentication methods](/docs/data-integration/connectors/create-connector#auth-methods). |
| `REST connector requires BASE_URL` | Missing or empty `BASE_URL` (the name is case-sensitive). | Add `BASE_URL '...'`. |
| `POSTGRES connector requires <HOST, PORT, DATABASE or USER>` | A required property is missing or empty. | Add it. |
| `S3 connector requires <BUCKET or ENDPOINT>` | A required property is missing or empty. | Add it. |
| `Connector already exists: <name>` | The name is taken. | Use `IF NOT EXISTS`, another name, or drop the old one. |
| `Unknown connector: <name>` | `ALTER`, `DROP`, `TEST`, `DISCOVER`, `SELECT` or `EXPORT` names a connector that does not exist. | Check `SHOW CONNECTORS`; names are case-sensitive. |
| `Execution error: Unknown connector: <name>` | The same, from `DESCRIBE CONNECTOR`. | As above. |
| `Parser: expected SET in ALTER CONNECTOR` | `ALTER CONNECTOR <name>` is followed by something other than `SET`. | `SET <property> <value>`. |
| `Parser: unexpected token 'SET' after the end of the statement` | Two `SET` assignments without a comma. | Separate them with `,`. |
| `Parser: expected table name` | A reserved word or a quoted string where a name is needed, or an unquoted `SECRET <name>` value. | Quote the secret reference: `'SECRET <name>'`. |
| `Access denied: principal '<user>' lacks privilege <privilege> on object '<object>'` | The user may not `CREATE`, `ALTER` or `DROP` the connector, or may not `SELECT` the table being exported. | Grant the privilege; see [privileges](/docs/security#rbac). |

## Testing and discovery {#test-discover}

| Message | Cause | Fix |
|---|---|---|
| `Parser: expected CONNECTOR after TEST` | `TEST` is followed by something else. | `TEST CONNECTOR <name>` |
| `Parser: expected SCHEMA after DISCOVER` | For example `DISCOVER CONNECTOR <name>`. | `DISCOVER SCHEMA FROM CONNECTOR <name>` |
| `Parser: expected FROM after DISCOVER SCHEMA` | `FROM` is missing. | As above. |
| `Parser: expected CONNECTOR after FROM` | The word `CONNECTOR` is missing. | As above. |
| `REST connector: unable to discover schema; set SCHEMA or RESOURCES property` | Neither property is set, and `BASE_URL` did not return a JSON object (including when it could not be reached). | Set `SCHEMA`. |
| `POSTGRES schema discovery is not implemented in Phase 1` | Not implemented. | |
| `S3 schema discovery is not implemented in Phase 1` | Not implemented. | |

## HTTP errors (REST connector) {#http}

These come from `SELECT`, `EXPORT`, and as the `message` of a failed `TEST`.

| Message | Cause | Fix |
|---|---|---|
| `REST connector: HTTP request failed` | No response: connection refused, unknown host, timeout (5 seconds), or the connector points at the Mnemosyne server itself. | Check the host, port and network. From a container, `127.0.0.1` is the container. |
| `REST connector: HTTP request failed while exporting to <resource>` | The same, during `EXPORT` (30-second response timeout). | As above. The service may still have received the request if only the response timed out. |
| `REST connector: HTTP <status>` | The service answered with a status outside 2xx. An `https://` URL typically gives `HTTP 400` because no TLS is used. | Check the path, the credentials and the scheme. |
| `REST connector: HTTP <status> while exporting to <resource>` | The same, during `EXPORT`. | As above. |
| `REST connector: invalid URL` | `BASE_URL` has no `://`. | `ALTER CONNECTOR <name> SET BASE_URL 'http://...'` |
| `Error: stoi` | The port in `BASE_URL` is not a number. | Correct `BASE_URL`. |

## Reading {#reading}

| Message | Cause | Fix |
|---|---|---|
| `Parser: expected . after connector name` | The resource is missing. | `FROM CONNECTOR <name>.<resource>` |
| `Parser: expected an alias after AS` | `AS` is not followed by a name. | Add the alias. |
| `Unknown column: <column>` | The resource's first object has no such key. | `SELECT *` to see the columns. |
| `REST connector: expected JSON array response` | The body is not a JSON array. | Point at an endpoint that returns an array. |
| `REST connector: expected JSON object in array` | An array element is not an object. | As above. |
| `REST connector: expected string in JSON` | An object has a nested object or array value, or is malformed. | Serve flat objects. |
| `Arithmetic requires numeric operands` | Arithmetic on a connector column, which is text. | `CAST` the column. |
| `SUM needs numeric values` | `SUM` over a text column. | `SUM(CAST(<column> AS Int64))` |
| `INSERT ... SELECT column count mismatch: target has <n> columns, SELECT returns <m>` | The select list does not match the table. | List the columns on both sides. |
| `INSERT ... SELECT: cannot convert value '<v>' to column type <type>` | A value does not fit the column. | Change the column type or filter the rows. |
| `SELECT FROM POSTGRES connector is not implemented in Phase 1` | Not implemented. | |
| `SELECT FROM S3 connector is not implemented in Phase 1` | Not implemented. | |

A comparison between a connector column and a number is not an error: it returns no rows. See
[column types](/docs/data-integration/connectors/reading-from-a-connector#types).

## Exporting {#export}

| Message | Cause |
|---|---|
| `Parser: expected TABLE after EXPORT` | `TABLE` is missing. |
| `Parser: expected TO after the table name in EXPORT` | `TO` is missing. |
| `Parser: expected CONNECTOR after TO` | `CONNECTOR` is missing. |
| `Parser: expected APPEND, OVERWRITE, MERGE or UPSERT after MODE` | `MODE` ends the statement. |
| `Parser: unexpected token '<token>' in EXPORT` | Something follows the statement's last clause. |
| `EXPORT MODE MERGE is not supported yet; use APPEND or OVERWRITE` (or `UPSERT`) | The mode is not implemented. |
| `Unknown EXPORT MODE '<word>'; expected APPEND or OVERWRITE` | Not a mode. |
| `Unknown table: <name>` | The source does not exist. |
| `EXPORT TO POSTGRES connector is not implemented in Phase 1` | Not implemented. |
| `EXPORT TO S3 connector is not implemented in Phase 1` | Not implemented. |

The code also defines `Connector <name> does not support WRITE` and
`REST connector: cannot export column '<column>' of type <type>`. No statement reaches them in this release: every
connector type has the `WRITE` capability.

## Examples {#examples}

```sql error="Parser: expected CONNECTOR after TEST"
TEST crm;
```

```sql error="Parser: expected FROM after DISCOVER SCHEMA"
DISCOVER SCHEMA CONNECTOR crm;
```

```sql error="Parser: expected CONNECTOR after FROM"
DISCOVER SCHEMA FROM crm;
```

```sql error="Parser: expected an alias after AS"
SELECT * FROM CONNECTOR crm.customers AS 'c';
```

## See also {#see-also}

- [Connectors overview](/docs/data-integration/connectors)
- [REST connector](/docs/data-integration/connectors/rest-connector)
