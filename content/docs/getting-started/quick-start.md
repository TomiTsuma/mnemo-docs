---
title: "Quick start"
sidebar_label: "Quick start"
sidebar_position: 1
description: "Run Mnemosyne in Docker and send your first statements."
doc_type: tutorial
---

## 1. Run the server {#run}

```bash
export MNEMO_ADMIN_PASSWORD='choose-a-strong-password'
docker run -d --name mnemosyne -p 1143:1143 \
  -e MNEMO_ADMIN_PASSWORD \
  -v mnemo_data:/app/data -v mnemo_catalog:/app/mnemo_catalog -v mnemo_models:/app/mnemo_models \
  ttsu/mnemo:0.1.0-rc2
curl http://localhost:1143/ping
```

All three volumes are needed: tables, the catalog and trained models. The image is in a private registry, so run
`docker login` with an account that has access.

## 2. Send statements {#send}

```bash
curl -u admin:$MNEMO_ADMIN_PASSWORD --data-binary 'CREATE DATABASE shop' http://localhost:1143/query
curl -u admin:$MNEMO_ADMIN_PASSWORD --data-binary 'USE shop' http://localhost:1143/query
```

`USE` is remembered for your credential.

## 3. First table and query {#first-query}

A new server has no database, so create one before the first table.

```sql
CREATE DATABASE shop;
USE shop;
CREATE TABLE orders (id Int64, country String, amount Float64) ENGINE = Part;
INSERT INTO orders VALUES (1, 'KE', 40), (2, 'DE', 15.5), (3, 'KE', 9.5);
SELECT country, COUNT(*) AS orders, SUM(amount) AS revenue FROM orders GROUP BY country ORDER BY revenue DESC;
```

```result
country  orders  revenue
-------  ------  -------
KE       2       49.5
DE       1       15.5
(2 rows)
```

## Next {#next}

[Connect from Python](./python.md), then read the [concepts](/docs/concepts).
