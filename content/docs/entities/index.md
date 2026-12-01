---
title: "First-class entities"
sidebar_position: 3.5
description: "Every object MnemoSQL can define, with a page for each."
doc_type: overview
---

Each of these is created with SQL, stored in the catalog and inspected with `SHOW` and `DESCRIBE`.

## Data

| Entity | What it is |
|---|---|
| [Database](/docs/sql-reference/statements/create-database) | Create a database, the namespace that holds tables and views. |
| [Table](/docs/sql-reference/statements/tables) | Define a table, change its columns, empty it and remove it. |
| [View](/docs/sql-reference/views/create-view) | Define a named query that runs each time it is read. |
| [Materialized view](/docs/sql-reference/views/materialized-views) | CREATE, ALTER and DROP MATERIALIZED VIEW: a query whose result is stored and refreshed on demand or on a schedule. |
| [Schema](/docs/sql-reference/catalog-objects/schema) | A named schema recorded under a database. |
| [Index](/docs/sql-reference/catalog-objects/secondary-index) | A secondary index definition on table columns. |

## Data integration

| Entity | What it is |
|---|---|
| [Connector](/docs/data-integration/connectors/create-connector) | Register a connector: a named, typed definition of an external system that Mnemosyne can read from and export to. |
| [Pipeline](/docs/data-integration/pipelines/pipeline) | A named job made of stages and tasks. |
| [Stage](/docs/data-integration/pipelines/stage) | An ordered step of a pipeline that groups tasks. |
| [Task](/docs/data-integration/pipelines/task) | One unit of work in a stage: a built-in step or a SQL statement. |
| [Trigger](/docs/data-integration/pipelines/trigger) | Starts a pipeline on a schedule, a table insert, a stream event or a webhook call. |
| [Job](/docs/data-integration/pipelines/job) | A catalog record that schedules work for a pipeline. |
| [Data quality rule](/docs/data-integration/pipelines/data-quality) | Declare checks on a table, run them, and decide whether a failure warns or fails. |
| [Topic](/docs/data-integration/streams/topic) | The named log that events are published to. |
| [Stream](/docs/data-integration/streams/stream) | A readable stream of events over a topic. |
| [Consumer group](/docs/data-integration/streams/consumer-group) | Remembers how far a consumer has read a stream. |
| [Window](/docs/data-integration/streams/window) | A named tumbling, sliding or session window definition. |
| [Stream processor](/docs/data-integration/streams/stream-processor) | A stored SELECT that handles new stream events each time it runs. |
| [Search index](/docs/data-integration/search/create-search-index) | Create a full-text search index over a text column of a table, with BM25 ranking. |
| [Document collection](/docs/data-integration/search/document-collection) | A named set of documents that a search index can cover. |

## Decision intelligence

| Entity | What it is |
|---|---|
| [Metric](/docs/decision-intelligence/metric) | A stored aggregate over a table. |
| [KPI](/docs/decision-intelligence/kpi) | A metric compared with a target. |
| [Alert](/docs/decision-intelligence/alert) | Fires when a KPI misses its target. |
| [Insight](/docs/decision-intelligence/insight) | A recorded observation, optionally about a metric. |
| [Recommendation](/docs/decision-intelligence/recommendation) | A recorded suggested action. |
| [Decision](/docs/decision-intelligence/decision) | A statement that runs when a condition holds, optionally after approval. |
| [Visualization](/docs/decision-intelligence/visualization) | A stored chart definition over a query, metric or model. |
| [Dashboard](/docs/decision-intelligence/dashboard) | A titled layout of visualizations. |
| [Monitor](/docs/decision-intelligence/monitor) | A catalog record of something to check at an interval. |

## Machine learning

| Entity | What it is |
|---|---|
| [Feature set](/docs/machine-learning/feature-set) | Names the table, key, features and target a model learns from. |
| [Dataset](/docs/machine-learning/dataset) | A named data source for model work: a table or a file. |
| [Model](/docs/machine-learning/model) | A named predictive model with numbered versions. |
| [Training job](/docs/machine-learning/training-job) | How to train a model: feature set, framework, algorithm and settings. |
| [Tuning job](/docs/machine-learning/tuning-job) | Searches hyperparameters for a training job. |
| [Model endpoint](/docs/machine-learning/model-endpoint) | A named deployment of one model version. |
| [Model template](/docs/machine-learning/model-template) | A reusable description of a model type, algorithm and hyperparameters. |

## Storage and cluster

| Entity | What it is |
|---|---|
| [Storage unit](/docs/storage-and-cluster/storage-unit) | Where table data is stored: a local path or an S3-compatible bucket. |
| [Tier policy](/docs/storage-and-cluster/tier-policy) | How long data counts as hot, warm and cold. |
| [Resource pool](/docs/storage-and-cluster/resource-pool) | A named CPU and memory allotment. |
| [Node](/docs/storage-and-cluster/node) | A server registered in the catalog. |
| [Cluster](/docs/storage-and-cluster/cluster) | A named group of nodes. |
| [Replica group](/docs/storage-and-cluster/replica-group) | A replication setting that tables can name. |
| [Shard group](/docs/storage-and-cluster/shard-group) | A hash-sharding rule over a key. |

## Security and tenancy

| Entity | What it is |
|---|---|
| [User](/docs/security/user) | An identity that can authenticate. |
| [Role](/docs/security/role) | A named set of privileges granted to users. |
| [Policy](/docs/security/policy) | A row filter or column mask applied to a role. |
| [Secret](/docs/security/secret) | An encrypted value that is never shown again. |
| [Audit log](/docs/security/audit-log) | The record of statements and authentication failures, and named retention definitions. |
| [Organization](/docs/security/organization) | The top level of tenancy. |
| [Project](/docs/security/project) | A project inside an organization. |
| [Environment](/docs/security/environment) | An environment, such as production, inside a project. |

## Knowledge and graph

| Entity | What it is |
|---|---|
| [Vector index](/docs/sql-reference/catalog-objects/vector-index) | A vector index definition over an embedding column. |
| [Knowledge base](/docs/sql-reference/catalog-objects/knowledge-base) | A knowledge base definition that names a vector index. |
| [Graph](/docs/sql-reference/catalog-objects/graph) | A named graph definition. |
| [Node type](/docs/sql-reference/catalog-objects/node-type) | A kind of vertex in a graph definition. |
| [Edge type](/docs/sql-reference/catalog-objects/edge-type) | A kind of relationship between two node types. |
