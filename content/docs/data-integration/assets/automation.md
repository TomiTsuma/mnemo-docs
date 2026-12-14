---
title: "Freshness, refresh policies and sensors"
sidebar_label: "Automation and sensors"
sidebar_position: 5
description: "Keep assets fresh without an external scheduler: freshness limits, refresh on upstream change or on a cron schedule, and sensors."
doc_type: reference
---

## Refresh policies {#policies}

```syntax
ALTER ASSET <asset> SET FRESHNESS MAX LAG '<duration>'
ALTER ASSET <asset> SET REFRESH ON UPSTREAM CHANGE
ALTER ASSET <asset> SET REFRESH EVERY '<cron>' [TZ '<zone>'] [CATCH UP | SKIP MISSED]
ALTER ASSET <asset> UNSET FRESHNESS
ALTER ASSET <asset> UNSET REFRESH
```

A scheduler thread evaluates the policies once a second and materializes the assets that are due, as the `admin` user, recorded in the run history like any other `MATERIALIZE`.

| Policy | The asset is rebuilt when |
|---|---|
| `FRESHNESS MAX LAG` | it was never built, or its last success is older than the lag. After a failed attempt it waits `lag / 10` (10 s to 10 min) before trying again, and an alert is raised. |
| `REFRESH ON UPSTREAM CHANGE` | an upstream asset was built successfully since this asset last looked. A restart does not rebuild an asset that is already built. |
| `REFRESH EVERY '<cron>'` | a cron tick passed. Five fields; day-of-month and day-of-week combine with OR, as in cron. Ticks missed while the server was down are skipped, or run once with `CATCH UP`. |

Time zones are fixed offsets: `'+03:00'`, `'-0500'`, or a name of a zone without daylight saving (such as `Africa/Nairobi`). A zone with daylight saving is refused, because the server has no time zone database.

Policies apply to unpartitioned assets that are not sources.

```sql
CREATE DATABASE docs_auto;
USE docs_auto;
CREATE TABLE readings (id Int64) ENGINE = Memory;
INSERT INTO readings VALUES (1), (2);
CREATE ASSET totals MATERIALIZE AS TABLE AS SELECT count(*) AS n FROM readings;
CREATE ASSET doubled MATERIALIZE AS TABLE AS SELECT n * 2 AS d FROM totals;
ALTER ASSET totals SET FRESHNESS MAX LAG '1 HOURS';
ALTER ASSET doubled SET REFRESH ON UPSTREAM CHANGE;
ALTER ASSET doubled SET REFRESH EVERY '0 9 * * 1-5' TZ 'Africa/Nairobi' CATCH UP;
SELECT asset, freshness_max_lag_seconds, refresh FROM system.asset_policies ORDER BY asset;
```

A new asset with a freshness policy builds itself within a second or so. What automation did is in `system.asset_automation` (`at`, `asset`, `trigger`, `status`, `detail`; the newest 1000 events, in memory) and in `DESCRIBE ASSET`:

```sql
USE docs_auto;
DESCRIBE ASSET doubled;
```

## Sensors {#sensors}

A sensor is a condition evaluated on an interval. When it holds it starts a materialization or raises a notification.

```syntax
CREATE [OR REPLACE] SENSOR [IF NOT EXISTS] <sensor> EVERY '<duration>'
    THEN { MATERIALIZE ASSET <asset> | NOTIFY '<message>' }
    { WHEN SELECT ... | ON RUN { FAILURE | SUCCESS } OF ASSET <asset> }
DROP SENSOR [IF EXISTS] <sensor>
SHOW SENSORS
ALTER SENSOR <sensor> { ENABLE | DISABLE }
```

- `WHEN SELECT ...` fires when the query returns rows. Read what the sensor has already handled with the scalar function `sensor_cursor` (text, empty at first) and move it by returning a column named `cursor`: the value in the last row becomes the new cursor. Without a `cursor` column the sensor fires at every interval while the query returns rows. The condition is last in the statement on purpose: a query's trailing implicit alias would swallow a keyword that follows it.
- `ON RUN FAILURE | SUCCESS OF ASSET` fires once per new run of that asset with that status. A new sensor reacts to runs from the moment it is created.
- `NOTIFY` writes to the alert history.

The cursor moves only after the action succeeded, so a failing action is retried at the next interval, and a handled batch is never handled again after a restart.

```sql
USE docs_auto;
CREATE TABLE feed (ts String) ENGINE = Memory;
INSERT INTO feed VALUES ('2026-01-01'), ('2026-01-02');
CREATE SENSOR new_feed EVERY '1 SECONDS' THEN MATERIALIZE ASSET totals
    WHEN SELECT ts AS cursor FROM feed WHERE ts > sensor_cursor() ORDER BY ts;
CREATE SENSOR totals_failed EVERY '5 SECONDS' THEN NOTIFY 'totals failed'
    ON RUN FAILURE OF ASSET totals;
SHOW SENSORS;
```

## Behaviour {#behaviour}

- Policies and sensors are journaled: they survive a restart. Sensor cursors and fire counts are in `asset_sensors.log` in the catalog directory.
- Runs started by automation take the same execution lock as any statement. A long run delays the others, so give heavy assets generous lags.
- Sensors are evaluated by the same thread, at most once a second.
- Dropping an asset forgets its policy. A sensor that mentions a dropped asset reports `ERROR` in `system.sensors` at its next evaluation.

## See also {#see-also}

[Checks](./checks.md), [Run control](./run-control.md), [System tables](./system-tables.md).
