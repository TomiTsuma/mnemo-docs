---
title: "Asset checks"
sidebar_label: "Checks"
sidebar_position: 4
description: "Assert things about an asset after it builds, and stop the assets that read it when a blocking check fails."
doc_type: reference
---

## Syntax {#syntax}

```syntax
CREATE [OR REPLACE] CHECK [IF NOT EXISTS] <check> ON ASSET <asset> [BLOCKING | WARN]
    { AS SELECT ... | FRESHNESS MAX LAG '<duration>' | SCHEMA }
DROP CHECK [IF EXISTS] <check>
SHOW CHECKS [ON ASSET <asset>]
CHECK ASSET <asset> [PARTITION '<key>']
```

| Kind | The check fails when |
|---|---|
| `AS SELECT ...` | the query returns any row (each row is a violation) |
| `FRESHNESS MAX LAG '1 HOURS'` | the asset has never built, or its last success is older than the lag |
| `SCHEMA` | the asset's columns differ from the baseline recorded by the first run (columns added, removed, or retyped are named) |

A check is `WARN` by default. A check that cannot be evaluated has status `ERROR`, and counts as failed for `BLOCKING`.

## Examples {#examples}

```sql
CREATE DATABASE docs_checks;
USE docs_checks;
CREATE TABLE payments (id Int64, amount Float64) ENGINE = Memory;
INSERT INTO payments VALUES (1, 10.0), (2, -3.0);
CREATE ASSET clean MATERIALIZE AS TABLE AS SELECT id, amount FROM payments;
CREATE ASSET report MATERIALIZE AS TABLE AS SELECT sum(amount) AS total FROM clean;
CREATE CHECK no_negative ON ASSET clean BLOCKING AS SELECT id FROM clean WHERE amount < 0;
CREATE CHECK shape ON ASSET clean WARN SCHEMA;
SHOW CHECKS;
```

After an asset builds, its checks run. A failed `BLOCKING` check leaves the asset built but stops every asset that reads it; those are recorded `BLOCKED`, and the run fails:

```sql error="Blocking check"
USE docs_checks;
MATERIALIZE ASSET report WITH UPSTREAM;
```

```sql
USE docs_checks;
SELECT asset, status FROM system.materializations ORDER BY asset;
```

Fix the data, and the next run passes:

```sql
USE docs_checks;
DELETE FROM payments WHERE amount < 0;
MATERIALIZE ASSET report WITH UPSTREAM;
SELECT * FROM report;
```

Run the checks of an asset on demand, without building it:

```sql
USE docs_checks;
CHECK ASSET clean;
```

## Behaviour {#behaviour}

- Results are in `system.asset_check_results`; the newest result of each check is in `system.asset_checks`. They persist across restarts.
- A failed `WARN` check is recorded and written to the alert history (`SHOW ALERT HISTORY`); it does not stop anything.
- `CREATE OR REPLACE CHECK` starts a check from nothing: its results and schema baseline are cleared.
- Dropping an asset drops its checks. Definitions are journaled and survive a restart.
- Creating a check needs the `MATERIALIZE` privilege on the asset.

## See also {#see-also}

[Automation and sensors](./automation.md), [System tables](./system-tables.md).
