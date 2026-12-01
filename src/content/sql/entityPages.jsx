import {
  ddlCatalogPipeline,
  storageTierStack,
  raftClusterTopology,
  entitiesTopologyBlueprint,
  queryIngestionBlueprint,
  queryDagExecution,
  streamingEnginePipeline,
  mlLifecycleBlueprint,
  dataLayerEntityBlueprint,
  connectorEntityBlueprint,
  pipelineEntityBlueprint,
  streamEntityBlueprint,
  mlWorkflowBlueprint,
} from '../../assets/blueprint-illustrations';

export const entityPages = {
  'entities/data-layer': {
    slug: 'entities/data-layer',
    path: '/sql-reference/entities/data-layer',
    badge: 'DATA LAYER',
    title: 'Data Layer Entities',
    description:
      'DATABASE, TABLE, VIEW, and MATERIALIZED_VIEW are the foundation catalog objects for analytical SQL, feature engineering, and ML source data in Mnemo — a Decision Support System by Core&Outline.',
    heroImage: dataLayerEntityBlueprint,
    heroImageAlt: 'DDL catalog pipeline for databases, tables, and views',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · DATA LAYER CATALOG',
    illustration: 'data-layer',
    illustrationTitle: 'Data Layer Topology',
    illustrationSubtitle: 'DATABASE → TABLE → VIEW → MATERIALIZED VIEW',
    sections: [
      {
        title: 'DATABASE',
        content: [
          {
            type: 'paragraph',
            text: 'A logical namespace for tables, views, and session-scoped catalog objects. Each HTTP connection tracks a current database; unqualified table names resolve there.',
          },
          {
            type: 'table',
            headers: ['Property', 'Type', 'Description'],
            rows: [
              ['name', 'string', 'Unique database identifier'],
              ['path', 'string', 'On-disk data directory (engine-dependent)'],
              ['engine', 'string', 'Default storage backend'],
              ['tables', 'list', 'Attached table names'],
            ],
          },
          {
            type: 'code',
            code: `CREATE DATABASE IF NOT EXISTS analytics;
CREATE DATABASE churn_ml;

USE analytics;
USE DATABASE churn_ml;   -- DATABASE keyword is optional

SHOW DATABASES;`,
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'DROP DATABASE',
            text: 'DROP DATABASE is not parsed today. Drop tables individually or recreate the catalog namespace.',
          },
        ],
      },
      {
        title: 'TABLE',
        content: [
          {
            type: 'paragraph',
            text: 'Structured columnar data with an optional storage engine and placement bindings (STORAGE_UNIT, SHARD_GROUP, REPLICA_GROUP).',
          },
          {
            type: 'code',
            code: `CREATE TABLE orders (
    id       Int64,
    region   String,
    amount   Float64,
    status   String,
    created  DateTime
) ENGINE = Memory;

CREATE TABLE IF NOT EXISTS customers (
    customer_id Int64,
    name        String,
    age         Int32
) ENGINE = Memory
  STORAGE_UNIT local_files
  SHARD_GROUP hash_by_id
  REPLICA_GROUP ha_three;

INSERT INTO orders VALUES
    (1, 'US-East', 99.50, 'completed', '2025-01-15 10:00:00'),
    (2, 'US-West', 42.00, 'pending', '2025-01-16 11:00:00');

SELECT region, sum(amount) AS total FROM orders GROUP BY region;`,
          },
        ],
      },
      {
        title: 'VIEW and MATERIALIZED VIEW',
        content: [
          {
            type: 'code',
            code: `CREATE VIEW active_orders AS
SELECT * FROM orders WHERE status = 'completed';

CREATE MATERIALIZED VIEW daily_totals AS
SELECT region, toDate(created) AS day, sum(amount) AS total
FROM orders
GROUP BY region, day;

REFRESH MATERIALIZED VIEW daily_totals;

SHOW VIEWS;
DESCRIBE VIEW active_orders;
DESCRIBE MATERIALIZED VIEW daily_totals;`,
          },
          {
            type: 'paragraph',
            text: 'Views are named SELECT queries. Materialized views store query results and are refreshed explicitly with REFRESH MATERIALIZED VIEW.',
          },
        ],
      },
    ],
  },

  'entities/storage-units': {
    slug: 'entities/storage-units',
    path: '/sql-reference/entities/storage-units',
    badge: 'STORAGE UNIT',
    title: 'Storage Units',
    description:
      'STORAGE_UNIT is a named, cluster-wide storage resource abstracting where table data lives — local paths or S3-compatible object stores — separately from the table ENGINE.',
    heroImage: storageTierStack,
    heroImageAlt: 'Tiered storage stack with local and S3 storage units',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · STORAGE UNIT STACK',
    illustration: 'storage-unit',
    illustrationTitle: 'Storage Binding',
    illustrationSubtitle: 'STORAGE_UNIT → CREATE TABLE',
    sections: [
      {
        title: 'Purpose and properties',
        content: [
          {
            type: 'list',
            items: [
              'Centralize storage configuration (path, bucket, credentials)',
              'Bind tables with STORAGE_UNIT name on CREATE TABLE',
              'Monitor capacity and usage across the cluster',
            ],
          },
          {
            type: 'table',
            headers: ['Property', 'Description'],
            rows: [
              ['name', 'Unique storage unit identifier'],
              ['type', 'LOCAL or S3'],
              ['status', 'ONLINE, DEGRADED, OFFLINE, MAINTENANCE'],
              ['path / bucket / endpoint', 'Type-specific location config'],
              ['capacity_bytes / used_bytes', 'Capacity telemetry'],
              ['reference_count', 'Tables bound to this unit'],
            ],
          },
        ],
      },
      {
        title: 'CREATE STORAGE_UNIT',
        content: [
          {
            type: 'code',
            code: `-- Local disk
CREATE STORAGE_UNIT su_local TYPE LOCAL PATH '/data/mnemo/local';

-- S3-compatible object store
CREATE STORAGE_UNIT su_s3 TYPE S3
    BUCKET 'my-bucket'
    ENDPOINT 'https://s3.amazonaws.com'
    REGION 'us-east-1';

CREATE STORAGE_UNIT IF NOT EXISTS su_archive TYPE LOCAL PATH '/mnt/archive';

-- Bind to a table
CREATE TABLE events (id Int64, payload String) ENGINE = Memory
    STORAGE_UNIT su_local;

SHOW STORAGE_UNITS;
DESCRIBE STORAGE_UNIT su_local;
DROP STORAGE_UNIT IF EXISTS su_archive;`,
          },
        ],
      },
    ],
  },

  'entities/nodes-and-clusters': {
    slug: 'entities/nodes-and-clusters',
    path: '/sql-reference/entities/nodes-and-clusters',
    badge: 'INFRASTRUCTURE',
    title: 'Nodes and Clusters',
    description:
      'NODE and CLUSTER catalog objects describe distributed topology. Register workers, drain gracefully, and inspect cluster membership — all via Mnemo SQL control verbs.',
    heroImage: raftClusterTopology,
    heroImageAlt: 'Raft cluster topology with leader and follower nodes',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · CLUSTER TOPOLOGY',
    illustration: 'nodes-cluster',
    illustrationTitle: 'Cluster Topology',
    illustrationSubtitle: 'CLUSTER · NODE · REGISTER · DRAIN',
    sections: [
      {
        title: 'CLUSTER',
        content: [
          {
            type: 'code',
            code: `CREATE CLUSTER production;
SHOW CLUSTERS;
DESCRIBE CLUSTER production;`,
          },
          {
            type: 'paragraph',
            text: 'A cluster groups nodes for distributed execution and consensus. Clusters are created once and nodes are registered into them.',
          },
        ],
      },
      {
        title: 'NODE lifecycle',
        content: [
          {
            type: 'code',
            code: `CREATE NODE w01 IN CLUSTER production HOST '10.0.0.1' PORT 9000;
CREATE NODE w02 IN CLUSTER production HOST '10.0.0.2' PORT 9001;

REGISTER NODE w02 HOST '10.0.0.2' PORT 9001;
DRAIN NODE w02;
REMOVE NODE IF EXISTS w02;

SHOW NODES;
DESCRIBE NODE w01;

ALTER NODE w01 SET PROPERTY status = 'ACTIVE';`,
          },
          {
            type: 'table',
            headers: ['Verb', 'Purpose'],
            rows: [
              ['REGISTER NODE', 'Add or update node host/port in catalog'],
              ['DRAIN NODE', 'Graceful drain before maintenance'],
              ['REMOVE NODE', 'Remove node from catalog'],
            ],
          },
        ],
      },
    ],
  },

  'entities/replication': {
    slug: 'entities/replication',
    path: '/sql-reference/entities/replication',
    badge: 'REPLICATION',
    title: 'Replica Groups',
    description:
      'REPLICA_GROUP defines high-availability replication policy. Bind tables with REPLICA_GROUP on CREATE TABLE to inherit replication factor and placement rules.',
    heroImage: raftClusterTopology,
    heroImageAlt: 'Replica group with primary and follower replicas',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · REPLICA GROUP',
    illustration: 'replication',
    illustrationTitle: 'Replication Topology',
    illustrationSubtitle: 'REPLICA_GROUP · FACTOR · PLACEMENT',
    sections: [
      {
        title: 'CREATE REPLICA_GROUP',
        content: [
          {
            type: 'code',
            code: `CREATE REPLICA_GROUP ha_three FACTOR 3;
CREATE REPLICA_GROUP standard_ha FACTOR 2;

CREATE TABLE critical_data (
    id   Int64,
    data String
) ENGINE = Memory
  REPLICA_GROUP ha_three;

SHOW REPLICA_GROUPS;
DESCRIBE REPLICA_GROUP ha_three;

ALTER REPLICA_GROUP ha_three SET PROPERTY factor = 3;
DROP REPLICA_GROUP IF EXISTS old_ha;`,
          },
        ],
      },
      {
        title: 'Properties',
        content: [
          {
            type: 'table',
            headers: ['Property', 'Description'],
            rows: [
              ['name', 'Replica group identifier'],
              ['factor', 'Number of replicas per shard'],
              ['status', 'ACTIVE, DEGRADED, OFFLINE'],
              ['reference_count', 'Tables using this group'],
            ],
          },
        ],
      },
    ],
  },

  'entities/sharding': {
    slug: 'entities/sharding',
    path: '/sql-reference/entities/sharding',
    badge: 'SHARDING',
    title: 'Shard Groups',
    description:
      'SHARD_GROUP distributes table rows across shards by a hash or range key. Specify SHARD_GROUP on CREATE TABLE for horizontal scaling.',
    heroImage: entitiesTopologyBlueprint,
    heroImageAlt: 'Shard group distributing rows across shard partitions',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · SHARD DISTRIBUTION',
    illustration: 'sharding',
    illustrationTitle: 'Shard Distribution',
    illustrationSubtitle: 'SHARD_GROUP · HASH KEY · PARTITIONS',
    sections: [
      {
        title: 'CREATE SHARD_GROUP',
        content: [
          {
            type: 'code',
            code: `CREATE SHARD_GROUP hash_by_id SHARDS 4 KEY id;
CREATE SHARD_GROUP customer_distribution SHARDS 8 KEY customer_id;

CREATE TABLE sales (
    id          Int64,
    customer_id Int64,
    amount      Float64
) ENGINE = Memory
  SHARD_GROUP customer_distribution;

SHOW SHARD_GROUPS;
DESCRIBE SHARD_GROUP hash_by_id;

ALTER SHARD_GROUP hash_by_id SET PROPERTY shards = 8;
DROP SHARD_GROUP IF EXISTS old_shards;`,
          },
        ],
      },
      {
        title: 'Combined placement example',
        content: [
          {
            type: 'code',
            code: `CREATE TABLE t (id Int64, data String)
ENGINE = Memory
STORAGE_UNIT warehouse_local
SHARD_GROUP hash_by_id
REPLICA_GROUP standard_ha;`,
          },
          {
            type: 'paragraph',
            text: 'Placement clauses are optional and order-independent after the column list and ENGINE clause.',
          },
        ],
      },
    ],
  },

  'entities/connectors': {
    slug: 'entities/connectors',
    path: '/sql-reference/entities/connectors',
    badge: 'CONNECTOR',
    title: 'Connectors',
    description:
      'CONNECTOR integrates external systems — REST APIs, PostgreSQL, S3 — into the Mnemo catalog. Query remote data with FROM CONNECTOR and discover schemas for ETL design.',
    heroImage: connectorEntityBlueprint,
    heroImageAlt: 'Connector federating external REST, Postgres, and S3 sources',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · CONNECTOR FEDERATION',
    illustration: 'connector',
    illustrationTitle: 'Connector Federation',
    illustrationSubtitle: 'REST · POSTGRES · S3 · DISCOVER SCHEMA',
    sections: [
      {
        title: 'CREATE CONNECTOR',
        content: [
          {
            type: 'code',
            code: `-- REST API
CREATE CONNECTOR api_rest TYPE REST
    BASE_URL 'http://127.0.0.1:8080'
    SCHEMA 'customers,orders';

-- PostgreSQL
CREATE CONNECTOR api_pg TYPE POSTGRES
    HOST 'localhost'
    PORT 5432
    DATABASE 'sales'
    USER 'app'
    PASSWORD 'secret';

-- S3
CREATE CONNECTOR api_s3 TYPE S3
    BUCKET 'data-lake'
    ENDPOINT 'http://127.0.0.1:9000'
    REGION 'us-east-1';

SHOW CONNECTORS;
DESCRIBE CONNECTOR api_rest;`,
          },
        ],
      },
      {
        title: 'TEST and DISCOVER SCHEMA',
        content: [
          {
            type: 'code',
            code: `TEST CONNECTOR api_rest;
DISCOVER SCHEMA FROM CONNECTOR api_rest;

-- Federated query
SELECT * FROM CONNECTOR api_rest.customers LIMIT 10;`,
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Masked secrets',
            text: 'PASSWORD, SECRET_KEY, and API_KEY values are masked in DESCRIBE output.',
          },
        ],
      },
    ],
  },

  'entities/pipelines': {
    slug: 'entities/pipelines',
    path: '/sql-reference/entities/pipelines',
    badge: 'PIPELINE',
    title: 'Pipelines',
    description:
      'PIPELINE orchestrates staged, dependent tasks (SQL steps, built-in operations) with optional cron triggers. Mnemo SQL control verbs RUN, PAUSE, and RESUME manage execution.',
    heroImage: pipelineEntityBlueprint,
    heroImageAlt: 'Pipeline DAG with ordered stages and tasks',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · PIPELINE DAG',
    illustration: 'pipeline',
    illustrationTitle: 'Pipeline Stages',
    illustrationSubtitle: 'STAGE · TASK · TRIGGER · RUN',
    sections: [
      {
        title: 'Hierarchy',
        content: [
          {
            type: 'paragraph',
            text: 'PIPELINE contains ordered STAGE objects. Each stage holds TASK entries (TYPE SQL or BUILT_IN) with optional DEPENDS ON edges. TRIGGER objects attach cron schedules.',
          },
          {
            type: 'code',
            code: `CREATE PIPELINE nightly_etl OWNER 'data-team';

CREATE STAGE ingestion IN PIPELINE nightly_etl ORDER 1;
CREATE STAGE transform   IN PIPELINE nightly_etl ORDER 2;
CREATE STAGE validate    IN PIPELINE nightly_etl ORDER 3;

CREATE TASK load_raw IN STAGE ingestion OF PIPELINE nightly_etl
    TYPE SQL
    QUERY 'INSERT INTO raw SELECT * FROM CONNECTOR api_rest.orders';

CREATE TASK aggregate IN STAGE transform OF PIPELINE nightly_etl
    TYPE SQL
    QUERY 'INSERT INTO summary SELECT region, sum(amount) FROM raw GROUP BY region'
    DEPENDS ON load_raw;

CREATE TRIGGER cron_midnight IN PIPELINE nightly_etl
    SCHEDULE '0 0 * * *';

RUN PIPELINE nightly_etl;
PAUSE PIPELINE nightly_etl;
RESUME PIPELINE nightly_etl;

SHOW PIPELINES;
DESCRIBE PIPELINE nightly_etl;`,
          },
        ],
      },
    ],
  },

  'entities/streams': {
    slug: 'entities/streams',
    path: '/sql-reference/entities/streams',
    badge: 'STREAMING',
    title: 'Streams',
    description:
      'TOPIC, STREAM, and CONSUMER_GROUP provide append-only event logs with PUBLISH and SUBSCRIBE verbs for event-driven pipelines in Mnemo.',
    heroImage: streamEntityBlueprint,
    heroImageAlt: 'Streaming pipeline from topic through stream to consumer group',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · STREAMING PIPELINE',
    illustration: 'stream',
    illustrationTitle: 'Event Flow',
    illustrationSubtitle: 'TOPIC · PUBLISH · STREAM · SUBSCRIBE',
    sections: [
      {
        title: 'TOPIC and STREAM',
        content: [
          {
            type: 'code',
            code: `CREATE TOPIC user_activity PARTITIONS 4 RETAIN 30 DAYS;
CREATE TOPIC audit_log PARTITIONS 8 RETAIN FOREVER;

CREATE STREAM user_events TOPIC user_activity RETAIN 7 DAYS;
CREATE CONSUMER_GROUP analytics ON STREAM user_events;

SHOW TOPICS;
SHOW STREAMS;
DESCRIBE TOPIC user_activity;
DESCRIBE STREAM user_events;`,
          },
        ],
      },
      {
        title: 'PUBLISH and SUBSCRIBE',
        content: [
          {
            type: 'code',
            code: `PUBLISH user_activity VALUES ('evt-1', 'click', '2025-01-15 10:00:00');
PUBLISH user_activity VALUES ('evt-2', 'purchase', '2025-01-15 10:05:00');

SUBSCRIBE user_events CONSUMER_GROUP analytics LIMIT 100;

ALTER STREAM user_events SET PROPERTY status = 'PAUSED';`,
          },
          {
            type: 'paragraph',
            text: 'Topics are partitioned logs. Streams bind to topics for consumer-facing retention. Consumer groups track offset cursors per subscriber.',
          },
        ],
      },
    ],
  },
};
