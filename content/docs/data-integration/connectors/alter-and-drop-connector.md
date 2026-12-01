---
title: "ALTER CONNECTOR and DROP CONNECTOR"
sidebar_label: "ALTER and DROP"
sidebar_position: 6
description: "Change the properties of a connector with ALTER CONNECTOR ... SET, and remove one with DROP CONNECTOR."
doc_type: reference
---

`ALTER CONNECTOR` changes the properties of an existing connector. `DROP CONNECTOR` removes it. A connector's type and
authentication method are fixed when it is created: to change either, drop the connector and create it again.

## Syntax {#syntax}

```syntax
ALTER CONNECTOR <name> SET <property> <value> [, SET <property> <value> ...]

DROP CONNECTOR [IF EXISTS] <name>
```

| Part | Required | Meaning |
|---|---|---|
| `<name>` | required | An existing connector. There is no `IF EXISTS` for `ALTER`. |
| `SET <property> <value>` | at least one | Sets the property to the value, replacing any previous value, or adds it if the connector did not have it. The value is a quoted string, a number or a bare word. |
| `,` between assignments | required between two assignments | Each further assignment repeats the word `SET` and is separated from the previous one by a comma. |
| `IF EXISTS` | optional (`DROP`) | Succeed when the connector does not exist. |

Property names are case-sensitive, exactly as in [`CREATE CONNECTOR`](/docs/data-integration/connectors/create-connector):
`SET base_url '...'` adds a new, unused property called `base_url` and leaves `BASE_URL` as it was.

## Examples {#examples}

Point a connector at a different URL and add a free-form property in one statement:

```sql
CREATE CONNECTOR crm TYPE REST BASE_URL 'http://crm-old.example.com' SCHEMA 'customers';
ALTER CONNECTOR crm SET BASE_URL 'http://crm.example.com', SET SCHEMA 'customers,orders';
DESCRIBE CONNECTOR crm;
```

```result
field         value
------------  ---------------------------
name          crm
type          REST
status        ACTIVE
auth          ANONYMOUS
SCHEMA        customers,orders
BASE_URL      http://crm.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(7 rows)
```

Replace a credential. The new value is masked in `DESCRIBE` like the old one:

```sql
CREATE CONNECTOR billing TYPE REST BASE_URL 'http://billing.example.com' AUTH API_KEY API_KEY 'old-key';
ALTER CONNECTOR billing SET API_KEY 'new-key';
DESCRIBE CONNECTOR billing;
```

```result
field         value
------------  ---------------------------
name          billing
type          REST
status        ACTIVE
auth          API_KEY
API_KEY       ***
BASE_URL      http://billing.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(7 rows)
```

Drop a connector, and drop one that is already gone:

```sql
DROP CONNECTOR billing;
DROP CONNECTOR IF EXISTS billing;
SHOW CONNECTORS;
```

```result
name  type  status
----  ----  ------
crm   REST  ACTIVE
(1 row)
```

## Behaviour {#behaviour}

### AUTH and TYPE cannot be changed {#auth-type}

`ALTER CONNECTOR c SET AUTH jwt` does not change the authentication method: it stores an extra property named
`AUTH` and leaves the method as it was. `SET TYPE S3` does the same with `TYPE`. Both are accepted without an
error, so check `DESCRIBE CONNECTOR` if you are not sure. The `auth` and `type` rows are the real values, the
`AUTH` and `TYPE` rows are the stray properties:

```sql
ALTER CONNECTOR crm SET AUTH jwt, SET TYPE S3;
DESCRIBE CONNECTOR crm;
```

```result
field         value
------------  ---------------------------
name          crm
type          REST
status        ACTIVE
auth          ANONYMOUS
AUTH          jwt
SCHEMA        customers,orders
TYPE          S3
BASE_URL      http://crm.example.com
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(9 rows)
```

### The change is applied, then validated {#validation}

The required properties of the type are checked after the assignments have been made. If the check fails the
statement reports the error, but the assignments are **not** rolled back: the connector keeps the invalid value
until you correct it.

:::warning[A rejected ALTER can still change the connector]
After `ALTER CONNECTOR crm SET BASE_URL ''` fails with `REST connector requires BASE_URL`, the connector's
`BASE_URL` is empty. Set it again before using the connector.
:::

```sql error="REST connector requires BASE_URL"
ALTER CONNECTOR crm SET BASE_URL '';
```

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
AUTH          jwt
SCHEMA        customers,orders
TYPE          S3
BASE_URL
capabilities  READ,WRITE,SCHEMA_DISCOVERY
(9 rows)
```

### Other rules {#other-rules}

- **Runtime state is kept.** An `ALTER` does not reset the status, the last test result or the metrics. Run
  [`TEST CONNECTOR`](/docs/data-integration/connectors/test-and-discover) again after changing where a connector points.
- **Journal and restart.** A successful `ALTER` and a `DROP` are written to the DDL journal, like `CREATE`, so they are
  replayed in order after a restart. A rejected `ALTER` is not journaled, so the invalid value described above does not
  survive a restart.
- **`DROP` removes the definition only.** Data that was exported through the connector stays where it is.
  Stored [secrets](/docs/data-integration/connectors/secrets-and-connectors) the connector referred to are not touched.

## Errors {#errors}

```sql error="Unknown connector: nosuch"
ALTER CONNECTOR nosuch SET BASE_URL 'http://x';
```

```sql error="Unknown connector: nosuch"
DROP CONNECTOR nosuch;
```

`SET` is required, and each assignment after the first needs a comma:

```sql error="Parser: expected SET in ALTER CONNECTOR"
ALTER CONNECTOR crm BASE_URL 'http://x';
```

```sql error="after the end of the statement"
ALTER CONNECTOR crm SET BASE_URL 'http://x' SET SCHEMA 'customers';
```

## See also {#see-also}

- [CREATE CONNECTOR](/docs/data-integration/connectors/create-connector)
- [SHOW and DESCRIBE connectors](/docs/data-integration/connectors/show-connectors)
- [Connector errors](/docs/data-integration/connectors/connector-errors)
