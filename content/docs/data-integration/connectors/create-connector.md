---
title: "CREATE CONNECTOR"
sidebar_label: "CREATE CONNECTOR"
sidebar_position: 2
description: "Register a connector: a named, typed definition of an external system that Mnemosyne can read from and export to."
doc_type: reference
---

`CREATE CONNECTOR` registers a connector under a name. The statement stores the definition (type, authentication
method and properties) and checks that the required properties are present. It does **not** contact the external
system: a connector pointing at a server that does not exist is created without complaint, and
[`TEST CONNECTOR`](/docs/data-integration/connectors/test-and-discover) is how you find out whether it works.

## Syntax {#syntax}

```syntax
CREATE CONNECTOR [IF NOT EXISTS] <name>
    TYPE <type>
    [AUTH <auth_method>]
    [<property> <value> ...]
```

| Part | Required | Default | Meaning |
|---|---|---|---|
| `IF NOT EXISTS` | optional | off | If a connector with this name exists, do nothing and succeed. The existing definition is left untouched. |
| `<name>` | required | | The connector's name. Names are global (not per database) and case-sensitive: `A2` and `a2` are two connectors. |
| `TYPE <type>` | required | | `REST`, `POSTGRES` (or `POSTGRESQL`) or `S3`, in any letter case. |
| `AUTH <auth_method>` | optional | `ANONYMOUS` | How the connector authenticates. See [Authentication methods](#auth-methods). |
| `<property> <value>` | per type | | Any number of property and value pairs, separated by spaces (no commas, no `=`). |

A property name is a single word. The value is a quoted string (`'...'`), a number, or a bare word. The parser keeps
the text of the value, so `PORT 5432` and `PORT '5432'` are the same. A property name is stored exactly as you
write it and compared case-sensitively: `base_url` is not `BASE_URL`.

### Connector types {#types}

| `TYPE` | Required properties | Implemented operations | Page |
|---|---|---|---|
| `REST` | `BASE_URL` | `TEST`, `DISCOVER`, `SELECT ... FROM CONNECTOR`, `EXPORT` | [REST connector](/docs/data-integration/connectors/rest-connector) |
| `POSTGRES` or `POSTGRESQL` | `HOST`, `PORT`, `DATABASE`, `USER` | none: the definition is stored and validated, nothing connects | [PostgreSQL connector](/docs/data-integration/connectors/postgres-connector) |
| `S3` | `BUCKET`, `ENDPOINT` | none: the definition is stored and validated, nothing connects | [S3 connector](/docs/data-integration/connectors/s3-connector) |

A property is "required" when it must be present and non-empty. Nothing checks the value's format: `PORT 'abc'` is
accepted for a PostgreSQL connector, and a REST `BASE_URL` that is not a URL is accepted (it fails later, when used).
Properties that the type does not know are accepted and stored, and have no effect.

### Authentication methods {#auth-methods}

`AUTH` takes one of these words (case-insensitive). The method is recorded and shown in `DESCRIBE CONNECTOR`;
what each method does at request time depends on the connector type.

| `AUTH` value | Also accepted | Effect in the REST connector |
|---|---|---|
| `ANONYMOUS` | | none (the default) |
| `USERNAME_PASSWORD` | `USER_PASSWORD` | none: recorded only, no credentials are sent |
| `API_KEY` | | sends the `API_KEY` property as the `X-API-Key` request header |
| `OAUTH2` | | sends the `TOKEN` property as `Authorization: Bearer <token>` |
| `JWT` | | sends the `TOKEN` property as `Authorization: Bearer <token>` |
| `CERTIFICATE` | | none: recorded only |
| `IAM_ROLE` | `IAM` | none: recorded only |

Any other word fails with `Unknown auth method: <word>`.

## Examples {#examples}

A REST connector, and the connectors list:

```sql
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://crm.example.com/api';
SHOW CONNECTORS;
```

```result
name  type  status
----  ----  ------
crm   REST  ACTIVE
(1 row)
```

The connector is `ACTIVE` as soon as it is created, although nothing has been checked. `DESCRIBE CONNECTOR` shows
what was stored; the capabilities come from the type:

```sql
DESCRIBE CONNECTOR crm;
```

```result
field         value
------------  ---------------------------
name          crm
type          REST
status        ACTIVE
auth          ANONYMOUS
BASE_URL      http://crm.example.com/api
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(6 rows)
```

A PostgreSQL connector with a password. `DESCRIBE` hides the value:

```sql
CREATE CONNECTOR warehouse TYPE POSTGRES HOST 'db.example.com' PORT 5432 DATABASE 'sales' USER 'reader' PASSWORD 'hunter2';
DESCRIBE CONNECTOR warehouse;
```

```result
field         value
------------  -------------------------------
name          warehouse
type          POSTGRES
status        ACTIVE
auth          ANONYMOUS
PASSWORD      ***
USER          reader
DATABASE      sales
PORT          5432
HOST          db.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY,CDC
(10 rows)
```

An S3 connector, with an optional `REGION`:

```sql
CREATE CONNECTOR lake TYPE S3 BUCKET 'raw-events' ENDPOINT 'http://minio.example.com:9000' REGION 'us-east-1';
DESCRIBE CONNECTOR lake;
```

```result
field         value
------------  -----------------------------
name          lake
type          S3
status        ACTIVE
auth          ANONYMOUS
REGION        us-east-1
ENDPOINT      http://minio.example.com:9000
BUCKET        raw-events
capabilities  READ,WRITE
(8 rows)
```

A REST connector that authenticates with an API key, and `IF NOT EXISTS`, which leaves the existing `crm` alone
even though the new definition differs:

```sql
CREATE CONNECTOR billing TYPE REST BASE_URL 'http://billing.example.com' AUTH API_KEY API_KEY 'k-123';
CREATE CONNECTOR IF NOT EXISTS crm TYPE REST BASE_URL 'http://elsewhere.example.com';
DESCRIBE CONNECTOR crm;
```

```result
field         value
------------  ---------------------------
name          crm
type          REST
status        ACTIVE
auth          ANONYMOUS
BASE_URL      http://crm.example.com/api
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(6 rows)
```

The type and authentication words are case-insensitive; the type is stored in upper case:

```sql
CREATE CONNECTOR events TYPE rest BASE_URL 'http://events.example.com' AUTH api_key API_KEY 'k-456';
SHOW CONNECTORS;
```

```result
name       type      status
---------  --------  ------
billing    REST      ACTIVE
crm        REST      ACTIVE
events     REST      ACTIVE
lake       S3        ACTIVE
warehouse  POSTGRES  ACTIVE
(5 rows)
```

## Behaviour {#behaviour}

- **Names are global and case-sensitive.** A connector belongs to the server, not to a database, so it is visible
  from every database and `USE` does not matter.
- **Validation is by presence only.** The required properties of the type must exist and be non-empty. Failures are
  reported before anything is stored, so a rejected statement leaves no connector behind.
- **Nothing is contacted.** `ACTIVE` means "defined", not "reachable". Run `TEST CONNECTOR` to check.
- **Properties are free-form.** Keys other than the documented ones are stored and shown by `DESCRIBE CONNECTOR`
  but never used. Because keys are case-sensitive, a key with the wrong case is also silently unused (unless it
  is a required one, which then fails the presence check).
- **Secrets.** Properties named `PASSWORD`, `API_KEY`, `SECRET_KEY`, `ACCESS_KEY`, `TOKEN` and `SECRET` are shown as
  `***` by `DESCRIBE CONNECTOR`. The value is stored as written, and so is the statement text in the server's DDL
  journal. To keep a credential out of the connector definition, refer to a stored secret instead:
  see [Secrets and connectors](/docs/data-integration/connectors/secrets-and-connectors).
- **Persistence.** The statement is recorded in the server's DDL journal and replayed when the server starts, so
  connectors survive a restart. What is recomputed at startup is the runtime state: the status returns to `ACTIVE`,
  and the last test result and the [metrics](/docs/data-integration/connectors/show-connectors#metrics) start from
  zero.
- **Reserved words as property names.** A few property names are keywords and are accepted anyway:
  `PATH`, `BUCKET`, `ENDPOINT`, `REGION`, `HOST`, `PORT`, `DATABASE` and `SCHEMA`. A property value that is the bare
  word `SECRET` is not accepted; see the secrets page for the quoted form.

## Errors {#errors}

A required property is missing or empty:

```sql error="REST connector requires BASE_URL"
CREATE CONNECTOR no_url TYPE REST;
```

```sql error="REST connector requires BASE_URL"
CREATE CONNECTOR empty_url TYPE REST BASE_URL '';
```

Property names are case-sensitive, so the lower-case spelling does not count:

```sql error="REST connector requires BASE_URL"
CREATE CONNECTOR lower TYPE REST base_url 'http://x';
```

Each type names the first missing property, checked in the order `HOST`, `PORT`, `DATABASE`, `USER` for PostgreSQL:

```sql error="POSTGRES connector requires USER"
CREATE CONNECTOR pg_no_user TYPE POSTGRES HOST 'h' PORT 5432 DATABASE 'd';
```

```sql error="S3 connector requires ENDPOINT"
CREATE CONNECTOR s3_no_endpoint TYPE S3 BUCKET 'b';
```

```sql error="S3 connector requires BUCKET"
CREATE CONNECTOR s3_no_bucket TYPE S3 ENDPOINT 'http://x:9000';
```

An unknown type, a missing `TYPE`, an unknown authentication method and a duplicate name:

```sql error="Unknown connector type: FTP"
CREATE CONNECTOR files TYPE FTP HOST 'h';
```

```sql error="Parser: expected TYPE after connector name"
CREATE CONNECTOR untyped REST BASE_URL 'http://x';
```

```sql error="Unknown auth method: BOGUS"
CREATE CONNECTOR odd TYPE REST BASE_URL 'http://x' AUTH BOGUS;
```

```sql error="Connector already exists: crm"
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://y';
```

## See also {#see-also}

- [REST connector](/docs/data-integration/connectors/rest-connector), [PostgreSQL connector](/docs/data-integration/connectors/postgres-connector), [S3 connector](/docs/data-integration/connectors/s3-connector)
- [ALTER CONNECTOR and DROP CONNECTOR](/docs/data-integration/connectors/alter-and-drop-connector)
- [TEST CONNECTOR and DISCOVER SCHEMA](/docs/data-integration/connectors/test-and-discover)
- [Secrets and connectors](/docs/data-integration/connectors/secrets-and-connectors)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
