import { mlLifecycleBlueprint, queryDagExecution, streamingEnginePipeline, mlWorkflowBlueprint } from '../../assets/blueprint-illustrations';

export const workflowPages = {
  'workflows/churn-classification': {
    slug: 'workflows/churn-classification',
    path: '/sql-reference/workflows/churn-classification',
    badge: 'WORKFLOW',
    title: 'Churn Classification — Full ML Lifecycle',
    description:
      'End-to-end workflow: seed training data, declare a FEATURE_SET, register a MODEL, run TRAINING_JOB, evaluate, deploy, and predict — entirely in Mnemo SQL on a Decision Support System by Core&Outline.',
    heroImage: mlWorkflowBlueprint,
    heroImageAlt: 'ML lifecycle from feature set through training to prediction',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · CHURN CLASSIFICATION WORKFLOW',
    illustration: 'workflow',
    illustrationTitle: 'ML Workflow Steps',
    illustrationSubtitle: 'TABLE → FEATURE_SET → TRAIN → DEPLOY → PREDICT',
    sections: [
      {
        title: 'Prerequisites',
        content: [
          {
            type: 'list',
            items: [
              'Running Mnemosyne server at http://127.0.0.1:1143',
              'Python ML runtime: scikit-learn, pandas, numpy, joblib',
              'Optional: optuna for advanced TUNING_JOB strategies',
            ],
          },
          {
            type: 'code',
            language: 'BASH',
            title: 'DEPENDENCIES',
            code: `pip install scikit-learn pandas numpy joblib
# optional hyperparameter search
pip install optuna`,
          },
        ],
      },
      {
        title: 'Step 1 — Database and seed data',
        content: [
          {
            type: 'code',
            code: `CREATE DATABASE IF NOT EXISTS model_test_db;
USE model_test_db;

DROP TABLE IF EXISTS ml_customers;
DROP FEATURE_SET IF EXISTS churn_features;
DROP MODEL IF EXISTS churn_model;
DROP TRAINING_JOB IF EXISTS churn_training;

CREATE TABLE ml_customers (
    customer_id     Int64,
    tenure          Int64,
    monthly_charges Float64,
    support_calls   Int64,
    churn           Int64
) ENGINE = Memory;

INSERT INTO ml_customers VALUES
    (1, 3, 95.50, 6, 1),
    (2, 24, 45.00, 1, 0),
    (3, 12, 88.20, 4, 1),
    (4, 36, 42.10, 0, 0),
    (5, 6, 102.00, 5, 1),
    (6, 48, 38.50, 0, 0);
-- load 50–100+ rows for stable metrics in production scripts`,
          },
        ],
      },
      {
        title: 'Step 2 — Feature set (explicit columns)',
        content: [
          {
            type: 'paragraph',
            text: 'Mnemo never auto-discovers feature columns. Declare ENTITY_KEY, FEATURES, and TARGET explicitly in CREATE FEATURE_SET.',
          },
          {
            type: 'code',
            code: `CREATE FEATURE_SET churn_features
    FROM ml_customers
    ENTITY_KEY(customer_id)
    FEATURES(tenure, monthly_charges, support_calls)
    TARGET churn;

SHOW FEATURE_SETS;
DESCRIBE FEATURE_SET churn_features;`,
          },
        ],
      },
      {
        title: 'Step 3 — Model registration and training job',
        content: [
          {
            type: 'code',
            code: `CREATE MODEL churn_model TYPE CLASSIFICATION;

CREATE TRAINING_JOB churn_training
    MODEL churn_model
    FEATURE_SET churn_features
    FRAMEWORK SKLEARN
    ALGORITHM RandomForestClassifier
    OBJECTIVE ACCURACY
    HYPERPARAMS(n_estimators=60, max_depth=6, random_state=42);

RUN TRAINING_JOB churn_training;

SHOW MODEL VERSIONS churn_model;
DESCRIBE MODEL VERSION churn_model:v1;`,
          },
        ],
      },
      {
        title: 'Step 4 — Optional hyperparameter tuning',
        content: [
          {
            type: 'code',
            code: `CREATE TUNING_JOB tune_rf
    TRAINING_JOB churn_training
    STRATEGY RANDOM
    TRIALS 6
    OBJECTIVE ACCURACY
    SEARCH_SPACE(n_estimators='20..120', max_depth='2..12');

RUN TUNING_JOB tune_rf;`,
          },
        ],
      },
      {
        title: 'Step 5 — Evaluate, deploy, predict',
        content: [
          {
            type: 'code',
            code: `EVALUATE MODEL churn_model:1;

DEPLOY MODEL churn_model:1 AS churn_endpoint;

-- Single vector scoring
PREDICT MODEL churn_model:1 WITH (
    tenure=2,
    monthly_charges=95.0,
    support_calls=5
);

-- Entity lookup from FEATURE_SET source table
PREDICT MODEL churn_model:1 FOR (customer_id=2);

-- Batch scoring — creates churn_model_predictions table
PREDICT MODEL churn_model:1 FROM ml_customers;

SELECT * FROM churn_model_predictions LIMIT 10;

SHOW MODEL ENDPOINTS churn_model;
SHOW MODEL METRICS churn_model;`,
          },
        ],
      },
      {
        title: 'Reproducibility checklist',
        content: [
          {
            type: 'table',
            headers: ['Artifact', 'Inspect with'],
            rows: [
              ['Feature set', 'DESCRIBE FEATURE_SET churn_features'],
              ['Training job', 'DESCRIBE TRAINING_JOB churn_training'],
              ['Model version', 'DESCRIBE MODEL VERSION churn_model:v1'],
              ['Endpoint', 'SHOW MODEL ENDPOINTS churn_model'],
            ],
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Integration test',
            text: 'Reference implementation: scripts/test_models_api.py and scripts/test_tuning_api.py in the Mnemo repository.',
          },
        ],
      },
    ],
  },

  'workflows/etl-pipeline': {
    slug: 'workflows/etl-pipeline',
    path: '/sql-reference/workflows/etl-pipeline',
    badge: 'WORKFLOW',
    title: 'ETL Pipeline — Connector to Analytics Table',
    description:
      'Complete ETL workflow: discover remote schema via CONNECTOR, define a multi-stage PIPELINE with SQL tasks, run on schedule, and query the resulting analytical table.',
    heroImage: queryDagExecution,
    heroImageAlt: 'ETL pipeline DAG from connector ingestion to summary table',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · ETL PIPELINE WORKFLOW',
    illustration: 'etl-workflow',
    illustrationTitle: 'ETL Data Flow',
    illustrationSubtitle: 'CONNECTOR → PIPELINE → TABLE → MAT. VIEW',
    sections: [
      {
        title: 'Step 1 — Setup database and connector',
        content: [
          {
            type: 'code',
            code: `CREATE DATABASE IF NOT EXISTS etl_demo;
USE etl_demo;

CREATE CONNECTOR revenue_api TYPE REST
    BASE_URL 'http://127.0.0.1:8080'
    SCHEMA 'orders,customers';

TEST CONNECTOR revenue_api;
DISCOVER SCHEMA FROM CONNECTOR revenue_api;`,
          },
        ],
      },
      {
        title: 'Step 2 — Target tables',
        content: [
          {
            type: 'code',
            code: `CREATE TABLE raw_orders (
    order_id   Int64,
    region     String,
    amount     Float64,
    order_date DateTime
) ENGINE = Memory;

CREATE TABLE daily_revenue (
    region String,
    day    DateTime,
    total  Float64
) ENGINE = Memory;`,
          },
        ],
      },
      {
        title: 'Step 3 — Pipeline with stages and tasks',
        content: [
          {
            type: 'code',
            code: `CREATE PIPELINE revenue_sync OWNER 'analytics';

CREATE STAGE extract IN PIPELINE revenue_sync ORDER 1;
CREATE STAGE load    IN PIPELINE revenue_sync ORDER 2;
CREATE STAGE rollup  IN PIPELINE revenue_sync ORDER 3;

CREATE TASK fetch_orders IN STAGE extract OF PIPELINE revenue_sync
    TYPE SQL
    QUERY 'INSERT INTO raw_orders SELECT * FROM CONNECTOR revenue_api.orders';

CREATE TASK summarize IN STAGE rollup OF PIPELINE revenue_sync
    TYPE SQL
    QUERY 'INSERT INTO daily_revenue SELECT region, toDate(order_date), sum(amount) FROM raw_orders GROUP BY region, toDate(order_date)'
    DEPENDS ON fetch_orders;

CREATE TRIGGER hourly IN PIPELINE revenue_sync SCHEDULE '0 * * * *';

RUN PIPELINE revenue_sync;`,
          },
        ],
      },
      {
        title: 'Step 4 — Query and monitor',
        content: [
          {
            type: 'code',
            code: `SELECT region, sum(total) AS revenue
FROM daily_revenue
GROUP BY region
ORDER BY revenue DESC;

SHOW PIPELINES;
DESCRIBE PIPELINE revenue_sync;

PAUSE PIPELINE revenue_sync;
RESUME PIPELINE revenue_sync;`,
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Integration test',
            text: 'See scripts/test_pipelines_api.py and scripts/test_connectors_api.py for runnable examples.',
          },
        ],
      },
    ],
  },

  'workflows/stream-ingestion': {
    slug: 'workflows/stream-ingestion',
    path: '/sql-reference/workflows/stream-ingestion',
    badge: 'WORKFLOW',
    title: 'Stream Ingestion — Events to Analytics',
    description:
      'Event-driven workflow: create TOPIC and STREAM, publish events with PUBLISH, consume with SUBSCRIBE, and land data in tables for downstream SELECT analytics.',
    heroImage: streamingEnginePipeline,
    heroImageAlt: 'Stream ingestion from publish through subscribe to analytics table',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · STREAM INGESTION WORKFLOW',
    illustration: 'stream',
    illustrationTitle: 'Stream Ingestion',
    illustrationSubtitle: 'PUBLISH → SUBSCRIBE → TABLE',
    sections: [
      {
        title: 'Step 1 — Streaming catalog objects',
        content: [
          {
            type: 'code',
            code: `CREATE DATABASE IF NOT EXISTS events_db;
USE events_db;

CREATE TOPIC user_activity PARTITIONS 4 RETAIN 30 DAYS;
CREATE STREAM activity_stream TOPIC user_activity RETAIN 7 DAYS;
CREATE CONSUMER_GROUP etl_consumer ON STREAM activity_stream;

SHOW TOPICS;
SHOW STREAMS;`,
          },
        ],
      },
      {
        title: 'Step 2 — Publish events',
        content: [
          {
            type: 'code',
            code: `PUBLISH user_activity VALUES ('evt-001', 'page_view', '2025-06-07 09:00:00');
PUBLISH user_activity VALUES ('evt-002', 'add_to_cart', '2025-06-07 09:01:30');
PUBLISH user_activity VALUES ('evt-003', 'purchase', '2025-06-07 09:05:00');`,
          },
        ],
      },
      {
        title: 'Step 3 — Subscribe and land in table',
        content: [
          {
            type: 'code',
            code: `CREATE TABLE activity_log (
    event_id   String,
    event_type String,
    event_ts   DateTime
) ENGINE = Memory;

-- Consume batch and insert (pattern depends on runtime binding)
SUBSCRIBE activity_stream CONSUMER_GROUP etl_consumer LIMIT 100;

-- Analytical query on landed data
SELECT event_type, count(*) AS n
FROM activity_log
GROUP BY event_type
ORDER BY n DESC;`,
          },
        ],
      },
      {
        title: 'Step 4 — Pipeline integration',
        content: [
          {
            type: 'code',
            code: `CREATE PIPELINE stream_to_table OWNER 'streaming';

CREATE STAGE consume IN PIPELINE stream_to_table ORDER 1;

CREATE TASK pull_events IN STAGE consume OF PIPELINE stream_to_table
    TYPE BUILT_IN
    OPERATION 'stream_consume'
    STREAM activity_stream
    CONSUMER_GROUP etl_consumer;

RUN PIPELINE stream_to_table;`,
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Integration test',
            text: 'See scripts/test_streams_api.py for publish/subscribe API coverage.',
          },
        ],
      },
    ],
  },
};
