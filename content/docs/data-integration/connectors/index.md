---
title: "Connectors"
sidebar_label: "Connectors"
sidebar_position: 1
description: "Objects that let Mnemosyne read from external systems and export to them."
doc_type: overview
---

A connector is a named, stored description of an external system. Statements read from it with `FROM CONNECTOR` and write to it with `EXPORT TABLE`.

| Page | Contents |
|---|---|
| [ALTER CONNECTOR and DROP CONNECTOR](./alter-and-drop-connector.md) | Change the properties of a connector with ALTER CONNECTOR ... SET, and remove one with DROP CONNECTOR. |
| [Connector errors](./connector-errors.md) | Every error message a connector statement can produce, what causes it and how to fix it. |
| [CREATE CONNECTOR](./create-connector.md) | Register a connector: a named, typed definition of an external system that Mnemosyne can read from and export to. |
| [EXPORT TABLE ... TO CONNECTOR](./export-to-a-connector.md) | Send the rows of a table, view or materialized view to an external system through a connector, appending to or replacing a resource. |
| [PostgreSQL connector](./postgres-connector.md) | The POSTGRES connector type: the properties it takes, what is validated, and what is not implemented yet. |
| [Reading from a connector](./reading-from-a-connector.md) | Query a connector's resource with SELECT ... FROM CONNECTOR, load it into a table with INSERT ... SELECT, and join it with tables. |
| [REST connector](./rest-connector.md) | The REST connector reads JSON arrays from an HTTP endpoint and exports table rows to it: properties, request format, response format and limits. |
| [S3 connector](./s3-connector.md) | The S3 connector type: the properties it takes, what is validated, and what is not implemented yet. |
| [Secrets and connectors](./secrets-and-connectors.md) | Refer to a stored secret from a connector, and know where credentials are masked and where they are stored in plain text. |
| [SHOW and DESCRIBE connectors](./show-connectors.md) | List connectors, their capabilities, status and usage metrics with SHOW CONNECTORS, SHOW CONNECTOR CAPABILITIES, STATUS and METRICS, and inspect one with DESCRIBE CONNECTOR. |
| [TEST CONNECTOR and DISCOVER SCHEMA](./test-and-discover.md) | Check that a connector works with TEST CONNECTOR, and list the resources a connector offers with DISCOVER SCHEMA FROM CONNECTOR. |
