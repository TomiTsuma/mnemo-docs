---
title: "Security and tenancy"
sidebar_label: "Security and tenancy"
sidebar_position: 9
description: "Authentication, users, roles, privileges, row and column policies, secrets, auditing and tenancy."
doc_type: reference
---

## Secure and insecure mode {#modes}

The server is **secure by default**: every request needs credentials, and it will not start without the
`MNEMO_ADMIN_PASSWORD` environment variable, which sets the password of the user `admin` on the first start.
Changing the variable later does not change a stored password. Only `GET /`, `/ping`, `/favicon.ico`, `/fonts/*`
and the login routes answer without credentials. Started with `--insecure`, anonymous requests act as `admin`:
use this only for local development.

Credentials are HTTP Basic authentication or a session token from `POST /v1/auth/login`, sent as
`Authorization: Bearer <token>`. See the [HTTP API](/docs/interfaces/http-api).

## Users, roles and privileges {#rbac}

```syntax
CREATE USER [IF NOT EXISTS] <user> [IDENTIFIED BY '<password>']
CREATE ROLE [IF NOT EXISTS] <role>
GRANT <privilege> ON <table> TO {USER | ROLE} <name>
GRANT ROLE <role> TO USER <user>
REVOKE <privilege> ON <table> FROM {USER | ROLE} <name>
SHOW USERS | SHOW ROLES | SHOW GRANTS
DESCRIBE USER <user>
DROP USER <user> | DROP ROLE <role>
```

Privileges name the operation, for example `SELECT` or `INSERT`. A user gets the privileges granted to them
directly and through their roles.

```sql
CREATE DATABASE docs_sec;
USE docs_sec;
CREATE TABLE accounts (id Int64, region String, balance Float64, ssn String) ENGINE = Memory;
CREATE USER alice IDENTIFIED BY 'Example#Pass1';
CREATE ROLE emea_rep;
GRANT SELECT ON accounts TO ROLE emea_rep;
GRANT ROLE emea_rep TO USER alice;
SHOW GRANTS;
```

Example output (timestamps vary):

```text
principal  type  privilege      object    granted_at
---------  ----  -------------  --------  -------------------
admin      ROLE  ADMIN          *         2026-12-01 10:29:27
emea_rep   ROLE  SELECT         accounts  2026-12-01 10:29:27
admin      USER  ROLE:admin     *         2026-12-01 10:29:27
alice      USER  ROLE:emea_rep  *         2026-12-01 10:29:27
(4 rows)
```

## Row filters and column masks {#policies}

```syntax
CREATE POLICY <name> ON <table> FOR ROLE <role> USING <condition>
CREATE POLICY <name> ON <table> FOR ROLE <role> MASK COLUMN <column> WITH <expression>
SHOW POLICIES | DESCRIBE POLICY <name> | DROP POLICY <name>
```

A row policy limits which rows the role sees; a mask replaces a column's value for the role. The table must exist.

```sql
CREATE POLICY emea_only ON accounts FOR ROLE emea_rep USING region = 'EMEA';
CREATE POLICY hide_ssn ON accounts FOR ROLE emea_rep MASK COLUMN ssn WITH '***-**-****';
SHOW POLICIES;
```

```result
name       table     kind         role      target
---------  --------  -----------  --------  -----------------
emea_only  accounts  ROW_FILTER   emea_rep  (region = 'EMEA')
hide_ssn   accounts  COLUMN_MASK  emea_rep  ssn
(2 rows)
```

## Secrets {#secrets}

```syntax
CREATE SECRET <name> VALUE '<value>'
SHOW SECRETS | DESCRIBE SECRET <name> | DROP SECRET <name>
```

Secrets are encrypted at rest and are never shown again. Set `MNEMO_SECRET_KEY` to supply the encryption key
yourself. [Connectors](/docs/data-integration/connectors) can refer to a secret instead of a literal password.

```sql
CREATE SECRET api_token VALUE 'example-token-value';
DESCRIBE SECRET api_token;
```

Example output (timestamps vary):

```text
field       value
----------  -------------------
name        api_token
value       ********
created_at  2026-12-01 10:29:27
(3 rows)
```

## Auditing {#audit}

Statements and authentication failures are recorded, with credential values redacted. Administrators read the log
at `GET /v1/audit`.

## Organizations, projects and environments {#tenancy}

```syntax
CREATE ORGANIZATION <org>
CREATE PROJECT <project> IN ORGANIZATION <org>
CREATE ENVIRONMENT <env> IN PROJECT <project> TYPE <type>
USE ORGANIZATION <org> | USE PROJECT <project> | USE ENVIRONMENT <env>
SHOW ORGANIZATIONS | SHOW PROJECTS | SHOW ENVIRONMENTS
```

The parent must exist. The `X-Mnemo-Organization`, `X-Mnemo-Project` and `X-Mnemo-Environment` request headers
select a scope and are refused when the name does not exist. Only administrators can list these objects. Treat
tenancy as a scoping aid and enforce access with privileges and policies.

## Limitations {#limitations}

- The server speaks plain HTTP. Terminate TLS in a proxy or load balancer in front of it.
- There is no login rate limiting. Limit repeated attempts at the proxy.
