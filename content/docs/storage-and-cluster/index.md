---
title: "Storage and cluster"
sidebar_label: "Storage and cluster"
sidebar_position: 8
description: "Storage units and tiers, nodes, clusters, replica groups and shard groups."
doc_type: reference
---

:::warning[Placement metadata, not distributed execution]
Replica groups and shard groups **do not distribute data**. A table bound to a 3-shard group keeps all its rows on
the server that received them, and replicas never receive them. The per-shard counts of `SHOW SHARD_STATUS` are
what a stable hash of the shard key would give. Do not rely on these objects for redundancy or scale-out: back up
the server's volumes.
:::

## Storage units {#storage-units}

A storage unit says where table data lives. Disk-backed engines use `su_default` unless a table names another.

```syntax
CREATE STORAGE_UNIT <name> TYPE <type> [BUCKET '<bucket>' ENDPOINT '<url>' ...]
CREATE TABLE <table> (...) ENGINE = <engine> STORAGE_UNIT <name>
ALTER STORAGE_UNIT <name> ... | DROP STORAGE_UNIT <name>
SHOW STORAGE_UNITS | DESCRIBE STORAGE_UNIT <name>
SHOW STORAGE UNIT CAPABILITIES | SHOW STORAGE_USAGE | SHOW STORAGE_METRICS
SHOW TIER_POLICIES
```

```sql
CREATE DATABASE docs_cluster;
USE docs_cluster;
CREATE TABLE local_events (id Int64) ENGINE = Part STORAGE_UNIT su_default;
```

An S3 unit needs a reachable S3-compatible service and credentials in the environment:

```sql no-run
CREATE STORAGE_UNIT su_s3 TYPE S3 BUCKET 'my-bucket' ENDPOINT 'https://s3.example.com';
```

## Nodes and clusters {#nodes-clusters}

```syntax
CREATE NODE <node> TYPE <type> ROLE <role>
REGISTER NODE <node> HOST '<host>' PORT <port>
DRAIN NODE <node> | REMOVE NODE [IF EXISTS] <node>
SHOW NODES | DESCRIBE NODE <node> | SHOW NODE_METRICS | SHOW NODE_CAPABILITIES
CREATE CLUSTER [IF NOT EXISTS] <cluster>
SHOW CLUSTERS | DESCRIBE CLUSTER <cluster> | SHOW CLUSTER STATUS | SHOW CLUSTER METRICS
```

```sql
CREATE NODE worker_01 TYPE COMPUTE ROLE WORKER;
CREATE CLUSTER analytics_cluster;
SHOW CLUSTERS;
```

## Replica groups and shard groups {#groups}

```syntax
CREATE REPLICA_GROUP <name> REPLICAS <n> CONSISTENCY <level>
CREATE SHARD_GROUP <name> TYPE HASH KEY <column> SHARDS <n>
CREATE TABLE <table> (...) ENGINE = <engine> REPLICA_GROUP <name>
REBALANCE SHARD_GROUP <name>
SHOW REPLICA_GROUPS | SHOW REPLICATION_STATUS
SHOW SHARD_GROUPS | SHOW SHARDS | SHOW SHARD_STATUS
```

```sql
CREATE REPLICA_GROUP standard_ha REPLICAS 3 CONSISTENCY QUORUM;
CREATE SHARD_GROUP by_customer TYPE HASH KEY customer_id SHARDS 4;
SHOW SHARD_GROUPS;
```
