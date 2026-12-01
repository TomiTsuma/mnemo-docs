---
title: "Part table administration"
sidebar_position: 3
description: "List the versions of a Part table, check its files and restore an earlier version."
doc_type: reference
---

Every change to a `Part` table publishes a new version. These statements work on `Part` tables only.

```syntax
SHOW VERSIONS <table>
CHECK TABLE <table>
RESTORE TABLE <table> TO VERSION <n>
RESTORE TABLE <table> TO TIMESTAMP '<time>'
```

```sql
CREATE DATABASE docs_parts;
USE docs_parts;
CREATE TABLE ledger (id Int64, amount Int64) ENGINE = Part;
INSERT INTO ledger VALUES (1, 10);
INSERT INTO ledger VALUES (2, 20);
CHECK TABLE ledger;
```

`SHOW VERSIONS ledger` lists the versions with their timestamps. To read an old version without restoring it, use
[time travel](/docs/sql-reference/statements/select/time-travel).

```sql
SHOW VERSIONS ledger;
RESTORE TABLE ledger TO VERSION 2;
SELECT id, amount FROM ledger ORDER BY id;
```

```result
id  amount
--  ------
1   10
(1 row)
```

Old versions are removed by background maintenance, see
[`MNEMO_PART_MAINTENANCE_SECONDS`](/docs/reference/environment-variables#environment).
