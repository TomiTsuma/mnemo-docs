import {
  sqlOverviewBlueprint,
  queryIngestionBlueprint,
  entitiesTopologyBlueprint,
  mlLifecycleBlueprint,
  dataTypesStack,
  ddlCatalogPipeline,
  metadataIntrospection,
  expressionsPrecedence,
  dmlInsertPipeline,
  queryDagExecution,
} from '../../assets/blueprint-illustrations';
import { entityPages } from './entityPages';
import { workflowPages } from './workflowPages';

export const coreSqlPages = {
  overview: {
    slug: 'overview',
    badge: 'MNEMO SQL',
    title: 'Mnemo SQL Documentation',
    description:
      'Mnemo SQL is the query and control language for Mnemo (Mnemosyne) — a Decision Support System by Core&Outline. This reference describes SQL syntax for analytics, catalog DDL, first-class entities, pipelines, streaming, and machine learning.',
    heroImage: sqlOverviewBlueprint,
    heroImageAlt: 'Axonometric blueprint map of Mnemo SQL statement categories',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · STATEMENT TAXONOMY',
    illustration: 'statements',
    illustrationTitle: 'Statement Categories',
    illustrationSubtitle: 'AXONOMETRIC LANGUAGE MAP',
    sections: [
      {
        title: 'What Mnemo SQL covers',
        content: [
          {
            type: 'paragraph',
            text: 'Mnemo is a Decision Support System by Core&Outline. Mnemo SQL is its primary interface — one language for analytical queries, infrastructure catalog objects, and ML lifecycles.',
          },
          {
            type: 'list',
            items: [
              'Analytical SQL — SELECT, INSERT, aggregations, joins, window functions (partial)',
              'Catalog DDL — databases, tables, views, materialized views',
              'First-class entities — storage units, nodes, replication, sharding, connectors, pipelines, streams',
              'Model layer — feature sets, training jobs, deployment, prediction, evaluation',
            ],
          },
          {
            type: 'paragraph',
            text: 'Statements are parsed by a recursive-descent parser (src/Parsers/parser.cpp). The canonical grammar sketch lives in src/Parsers/grammar.y.',
          },
        ],
      },
      {
        title: 'Quick example',
        content: [
          {
            type: 'code',
            code: `CREATE DATABASE IF NOT EXISTS analytics;
USE analytics;

CREATE TABLE orders (
    id     Int64,
    region String,
    amount Float64
) ENGINE = Memory;

INSERT INTO orders VALUES
    (1, 'US-East', 99.50),
    (2, 'US-West', 42.00);

SELECT region, sum(amount) AS total
FROM orders
GROUP BY region
ORDER BY total DESC
LIMIT 10;`,
          },
          {
            type: 'code',
            language: 'BASH',
            title: 'HTTP • EXAMPLE',
            code: `curl -s "http://127.0.0.1:1143/?query=SELECT%201"
# or POST JSON: {"query": "SELECT 1", "format": "JSON"}`,
          },
        ],
      },
      {
        title: 'Documentation map',
        content: [
          {
            type: 'table',
            headers: ['Section', 'Topics'],
            rows: [
              ['Getting started', 'Running queries, conventions, session context'],
              ['Data types', 'Column types, literals, compatibility'],
              ['Queries (DQL)', 'SELECT, joins, GROUP BY, ORDER BY, LIMIT'],
              ['Data manipulation', 'INSERT'],
              ['Schema & DDL', 'CREATE / DROP / ALTER for tables and catalog objects'],
              ['Metadata', 'SHOW, DESCRIBE, EXPLAIN, USE'],
              ['Expressions', 'Operators, functions, precedence'],
              ['First-class entities', 'Storage, nodes, replication, connectors, pipelines, streams'],
              ['Model layer', 'ML catalog, training, inference'],
              ['Grammar reference', 'Full EBNF, lexer, keywords, statement catalog'],
            ],
          },
        ],
      },
      {
        title: 'Not yet implemented',
        content: [
          {
            type: 'callout',
            calloutType: 'warning',
            title: 'Parser limitations',
            text: 'UPDATE, DELETE, DROP DATABASE, SET session variables, WITH (CTE), UNION, DISTINCT select modifier, and several expression forms (BETWEEN, CASE, CAST, LIKE, IS NULL) are not fully parsed today. Consult the grammar reference before use.',
          },
        ],
      },
    ],
  },

  'getting-started': {
    slug: 'getting-started',
    badge: 'GETTING STARTED',
    title: 'Getting Started with Mnemo SQL',
    description:
      'Start a Mnemosyne server with Docker Compose, verify health on port 1143, and run your first Mnemo SQL queries over HTTP.',
    heroImage: queryIngestionBlueprint,
    heroImageAlt: 'HTTP query ingestion through lexer, parser, analyzer, and executor',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · QUERY INGESTION PIPELINE',
    illustration: 'parser',
    illustrationTitle: 'Query Processing Pipeline',
    illustrationSubtitle: 'LEXER → PARSER → ANALYZER → EXECUTOR',
    sections: [
      {
        title: 'Prerequisites',
        content: [
          {
            type: 'list',
            items: [
              'Docker Engine 24+ and Docker Compose v2',
              'Mnemo project root (for build: .) or image ttsuma/mnemo:latest',
              'HTTP query endpoint after startup: http://127.0.0.1:1143/',
            ],
          },
        ],
      },
      {
        title: 'Setup with Docker Compose',
        content: [
          {
            type: 'paragraph',
            text: 'Create docker-compose.yml in the Mnemo project root, then start the stack. Persistent volumes store catalog data (/tmp/mnemosyne) and trained model artifacts (/app/mnemo_models).',
          },
          {
            type: 'code',
            language: 'YAML',
            title: 'docker-compose.yml',
            code: `services:
  mnemo:
    build: .
    image: ttsuma/mnemo:latest
    ports:
      - "1143:1143"
      - "4311:4311"
    environment:
      MNEMO_PYTHON: /opt/venv/bin/python
      MNEMO_ML_RUNTIME: /app/ml_runtime/run.py
      MNEMO_MODELS_DIR: /app/mnemo_models
    volumes:
      - mnemo_data:/tmp/mnemosyne
      - mnemo_models:/app/mnemo_models
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:1143/ping"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 10s
    restart: unless-stopped

volumes:
  mnemo_data:
  mnemo_models:`,
          },
          {
            type: 'code',
            language: 'BASH',
            title: 'START · VERIFY',
            code: `docker compose up -d
docker compose ps

curl -s http://127.0.0.1:1143/ping`,
          },
        ],
      },
      {
        title: 'Running a query',
        content: [
          {
            type: 'code',
            language: 'BASH',
            title: 'HTTP GET',
            code: `curl -G "http://127.0.0.1:1143/" --data-urlencode "query=SHOW DATABASES"`,
          },
          {
            type: 'code',
            language: 'JSON',
            title: 'HTTP POST',
            code: `{
  "query": "SELECT region, count(*) FROM orders GROUP BY region",
  "format": "JSON"
}`,
          },
        ],
      },
      {
        title: 'Typical workflow',
        content: [
          {
            type: 'ordered-list',
            items: [
              'Create or select a database — CREATE DATABASE … then USE db_name',
              'Define schema — CREATE TABLE … (optionally bind STORAGE_UNIT, SHARD_GROUP, REPLICA_GROUP)',
              'Load data — INSERT INTO … VALUES …',
              'Query — analytical SELECT with filters and aggregates',
              'Operate — SHOW, DESCRIBE, entity-specific commands (connectors, pipelines, models)',
            ],
          },
          {
            type: 'code',
            code: `CREATE DATABASE IF NOT EXISTS demo;
USE demo;

CREATE TABLE events (id Int64, ts DateTime, payload String) ENGINE Memory;
INSERT INTO events VALUES (1, '2025-01-15 10:00:00', 'click');

SELECT count(*) FROM events;`,
          },
        ],
      },
      {
        title: 'Sessions and databases',
        content: [
          {
            type: 'list',
            items: [
              'Each connection has a current database (session context)',
              'USE analytics or USE DATABASE analytics switches context',
              'Unqualified table names resolve in the current database',
              'SHOW DATABASES lists databases; SHOW TABLES lists tables in the current database',
            ],
          },
        ],
      },
    ],
  },

  'data-types': {
    slug: 'data-types',
    badge: 'DATA TYPES',
    title: 'Data Types',
    description:
      'Mnemo column types are defined at table creation and resolved through the type system. Type names generally follow ClickHouse-style naming.',
    heroImage: dataTypesStack,
    heroImageAlt: 'Layered axonometric stack of Mnemo column type definitions',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · TYPE SYSTEM STACK',
    sections: [
      {
        title: 'Primitive types',
        content: [
          {
            type: 'table',
            headers: ['SQL name', 'Description', 'Notes'],
            rows: [
              ['UInt8', '8-bit unsigned integer', '0 … 255'],
              ['UInt16', '16-bit unsigned', ''],
              ['UInt32', '32-bit unsigned', ''],
              ['UInt64', '64-bit unsigned', 'Common for IDs'],
              ['Int8', '8-bit signed', ''],
              ['Int16', '16-bit signed', ''],
              ['Int32', '32-bit signed', ''],
              ['Int64', '64-bit signed', 'Common default for integers'],
              ['Float32', '32-bit IEEE float', ''],
              ['Float64', '64-bit IEEE float', ''],
              ['String', 'Variable-length UTF-8 string', ''],
              ['FixedString(N)', 'Fixed-width string', 'N = length'],
              ['Date', 'Calendar date', "Literal: '2025-01-15'"],
              ['DateTime', 'Timestamp', "Literal: '2025-01-15 12:00:00'"],
              ['Bool', 'Boolean', 'TRUE / FALSE'],
              ['UUID', '128-bit UUID', ''],
              ['Decimal', 'Decimal fixed-point', 'Precision/scale as implemented'],
              ['Array(T)', 'Nested array type', 'Composite; see factory'],
            ],
          },
        ],
      },
      {
        title: 'Table definition example',
        content: [
          {
            type: 'code',
            code: `CREATE TABLE metrics (
    event_id   UInt64,
    user_id    Int64,
    score      Float64,
    tag        String,
    created_at DateTime
) ENGINE = Memory;`,
          },
        ],
      },
      {
        title: 'Literals vs types',
        content: [
          {
            type: 'table',
            headers: ['Literal', 'Typical inferred type'],
            rows: [
              ['42', 'Integer (Int64 in parser AST)'],
              ['3.14', 'Float64'],
              ["'text'", 'String'],
              ['NULL', 'Nullable context only'],
              ['TRUE / FALSE', 'Bool'],
            ],
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Type aliases',
            text: 'Older docs may refer to VARCHAR, TIMESTAMP, or INT64. In DDL, prefer native names: String, DateTime, Int64.',
          },
        ],
      },
    ],
  },

  queries: {
    slug: 'queries',
    badge: 'ANALYTICAL SQL',
    title: 'Queries (DQL)',
    description:
      'Mnemo SQL supports read queries through SELECT. This section covers analytical query patterns including joins, aggregation, and execution plans.',
    heroImage: queryDagExecution,
    heroImageAlt: 'DAG execution plan with vector scan, shuffle, and final aggregate stages',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · DAG EXECUTION PLAN',
    illustration: 'dag',
    illustrationTitle: 'DAG-Based Execution Plan',
    illustrationSubtitle: 'ISOMETRIC PROCESS ARCHITECTURE',
    sections: [
      {
        title: 'Basic SELECT',
        content: [
          {
            type: 'code',
            code: `SELECT * FROM customers;
SELECT name, age FROM customers;
SELECT name AS customer_name, age FROM customers;`,
          },
        ],
      },
      {
        title: 'WHERE, GROUP BY, HAVING',
        content: [
          {
            type: 'code',
            code: `SELECT * FROM orders
WHERE amount > 100 AND status = 'completed';

SELECT region, sum(amount) AS total, count(*) AS n
FROM orders
GROUP BY region
HAVING total > 1000;`,
          },
        ],
      },
      {
        title: 'ORDER BY and LIMIT',
        content: [
          {
            type: 'code',
            code: `SELECT region, sum(amount) AS total
FROM orders
GROUP BY region
ORDER BY total DESC, region ASC;

SELECT * FROM orders ORDER BY id LIMIT 10;

-- LIMIT offset, count  (skip offset rows, return count rows)
SELECT * FROM orders ORDER BY id LIMIT 20, 10;`,
          },
        ],
      },
      {
        title: 'Joins',
        content: [
          {
            type: 'code',
            code: `SELECT c.name, o.total
FROM customers c
INNER JOIN orders o ON c.customer_id = o.customer_id;

SELECT c.name, o.total
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id;

SELECT *
FROM a
JOIN b ON a.id = b.a_id
LEFT JOIN c ON b.id = c.b_id;`,
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Connector joins',
            text: 'Join local tables with connector resources by materializing or using subqueries with FROM CONNECTOR.',
          },
        ],
      },
      {
        title: 'DISTINCT, UNION, WITH',
        content: [
          {
            type: 'callout',
            calloutType: 'warning',
            title: 'Not yet wired',
            text: 'DISTINCT, UNION, and WITH (CTE) appear in the grammar stub but are not fully wired in the current recursive-descent parse_select. Do not rely on them until parser support is added.',
          },
        ],
      },
      {
        title: 'EXPLAIN',
        content: [
          {
            type: 'code',
            code: 'EXPLAIN SELECT * FROM orders WHERE amount > 10;',
          },
          {
            type: 'callout',
            calloutType: 'warning',
            title: 'Skew detection',
            text: 'The execution plan highlights nodes in red if data skew is detected during the Shuffle phase. Skewed data can bottleneck the Final Aggregate.',
          },
        ],
      },
    ],
  },

  dml: {
    slug: 'dml',
    badge: 'DML',
    title: 'Data Manipulation (DML)',
    description:
      'Mnemo SQL currently supports INSERT for loading data. UPDATE and DELETE are not implemented in the parser.',
    heroImage: dmlInsertPipeline,
    heroImageAlt: 'INSERT pipeline from VALUES through type coercion into table storage',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · DML INSERT PIPELINE',
    sections: [
      {
        title: 'INSERT syntax',
        content: [
          {
            type: 'code',
            code: `INSERT INTO customers VALUES
    (1, 'Alice', 25),
    (2, 'Bob', 30);

INSERT INTO customers (customer_id, name, age) VALUES
    (3, 'Charlie', 35);

INSERT INTO orders VALUES (1, 'US-East', 99.50);`,
          },
        ],
      },
      {
        title: 'Types in VALUES',
        content: [
          {
            type: 'code',
            code: `INSERT INTO events VALUES
    (1, '2025-01-15 10:00:00', 'payload text'),
    (2, '2025-01-16 11:00:00', 'other');`,
          },
          {
            type: 'paragraph',
            text: 'Values are parsed as expressions (literals). The server coerces string forms to column types (DateTime, Int64, etc.).',
          },
        ],
      },
      {
        title: 'TRUNCATE',
        content: [
          {
            type: 'code',
            code: 'TRUNCATE TABLE orders;',
          },
          {
            type: 'callout',
            calloutType: 'warning',
            title: 'Future DML',
            text: 'UPDATE and DELETE are documented in legacy docs/GRAMMAR.md but are not present in Parser::parse_query(). Track parser changes before adopting.',
          },
        ],
      },
    ],
  },

  ddl: {
    slug: 'ddl',
    badge: 'DDL',
    title: 'Schema and DDL',
    description:
      'Data Definition Language commands create and modify catalog objects: databases, tables, views, and Mnemo first-class entities.',
    heroImage: ddlCatalogPipeline,
    heroImageAlt: 'DDL catalog pipeline for CREATE, DROP, ALTER, and view definitions',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · DDL CATALOG PIPELINE',
    sections: [
      {
        title: 'Statement summary',
        content: [
          {
            type: 'table',
            headers: ['Statement', 'Purpose'],
            rows: [
              ['CREATE DATABASE', 'New database namespace'],
              ['CREATE TABLE', 'Columnar table with engine'],
              ['CREATE VIEW', 'Named query'],
              ['CREATE MATERIALIZED VIEW', 'Stored query result'],
              ['CREATE (entities)', 'Storage units, nodes, connectors, …'],
              ['DROP / DETACH', 'Remove catalog objects'],
              ['TRUNCATE TABLE', 'Clear table data'],
              ['ALTER TABLE', 'Add/drop/modify columns'],
              ['ALTER (entities)', 'SET properties on nodes, streams, …'],
              ['REFRESH MATERIALIZED VIEW', 'Recompute materialized view'],
            ],
          },
        ],
      },
      {
        title: 'IF NOT EXISTS / IF EXISTS',
        content: [
          {
            type: 'code',
            code: `CREATE DATABASE IF NOT EXISTS analytics;
CREATE TABLE IF NOT EXISTS t (id Int64);
DROP VIEW IF EXISTS old_view;`,
          },
        ],
      },
      {
        title: 'CREATE TABLE with placement',
        content: [
          {
            type: 'code',
            code: `CREATE TABLE t (id Int64, data String)
ENGINE = Memory
STORAGE_UNIT local_files
SHARD_GROUP hash_by_id
REPLICA_GROUP ha_three;`,
          },
        ],
      },
    ],
  },

  metadata: {
    slug: 'metadata',
    badge: 'METADATA',
    title: 'Metadata and Introspection',
    description:
      'Commands to inspect catalog state, schema, and query plans.',
    heroImage: metadataIntrospection,
    heroImageAlt: 'SHOW, DESCRIBE, EXPLAIN, and USE database introspection modules',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · METADATA INTROSPECTION',
    sections: [
      {
        title: 'Overview',
        content: [
          {
            type: 'table',
            headers: ['Command', 'Purpose'],
            rows: [
              ['SHOW …', 'List objects or status'],
              ['DESCRIBE / DESC', 'Object schema and properties'],
              ['EXPLAIN', 'Logical/physical plan for a query'],
              ['USE', 'Set current database'],
            ],
          },
        ],
      },
      {
        title: 'USE database',
        content: [
          {
            type: 'code',
            code: 'USE [DATABASE] db_name;',
          },
        ],
      },
      {
        title: 'SHOW and DESCRIBE',
        content: [
          {
            type: 'code',
            code: `SHOW DATABASES;
SHOW TABLES;
DESCRIBE orders;
DESC TABLE orders;`,
          },
        ],
      },
      {
        title: 'EXPLAIN',
        content: [
          {
            type: 'code',
            code: 'EXPLAIN <any supported statement>;',
          },
        ],
      },
    ],
  },

  expressions: {
    slug: 'expressions',
    badge: 'EXPRESSIONS',
    title: 'Expressions',
    description:
      'Mnemo SQL expressions combine literals, column references, operators, and function calls with defined precedence.',
    heroImage: expressionsPrecedence,
    heroImageAlt: 'Operator precedence ladder from OR through primary expressions',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · EXPRESSION PRECEDENCE',
    sections: [
      {
        title: 'Operator precedence',
        content: [
          {
            type: 'ordered-list',
            items: [
              'OR',
              'AND',
              'Comparison (=, !=, <>, <, >, <=, >=, IN)',
              'Additive (+, -)',
              'Multiplicative (*, /, %)',
              'Unary (-, NOT) — limited in current parser',
              'Primary (literals, identifiers, parentheses, functions, subqueries)',
            ],
          },
        ],
      },
      {
        title: 'Boolean and arithmetic',
        content: [
          {
            type: 'code',
            code: `WHERE amount > 100 AND region = 'US-East'
WHERE status IN (SELECT status FROM allowed)
WHERE id IN (1, 2, 3)

SELECT price * quantity AS line_total FROM lines;
SELECT (a + b) / 2 AS mid FROM t;`,
          },
        ],
      },
      {
        title: 'Planned expression features',
        content: [
          {
            type: 'callout',
            calloutType: 'warning',
            title: 'Grammar stub only',
            text: 'BETWEEN, CASE WHEN, CAST, IS NULL, LIKE, and ARRAY literals appear in the grammar stub but are not fully implemented. Verify support before use.',
          },
        ],
      },
    ],
  },

  entities: {
    slug: 'entities',
    badge: 'ENTITIES',
    title: 'First-Class Entities',
    description:
      'Mnemo extends SQL with catalog objects for storage, cluster topology, data integration, orchestration, and streaming — each with CREATE, SHOW, DESCRIBE, and control verbs. See individual entity pages for properties and worked SQL examples.',
    heroImage: entitiesTopologyBlueprint,
    heroImageAlt: 'First-class entity topology connecting connectors, pipelines, streams, and tables',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · ENTITY TOPOLOGY',
    illustration: 'entities',
    illustrationTitle: 'Entity Topology',
    illustrationSubtitle: 'STORAGE · CONNECTORS · PIPELINES · STREAMS',
    sections: [
      {
        title: 'Entity map',
        content: [
          {
            type: 'table',
            headers: ['Entity', 'CREATE', 'DROP', 'ALTER', 'SHOW', 'DESCRIBE'],
            rows: [
              ['Storage unit', '✓', '✓', '—', '✓', '✓'],
              ['Node', '✓', '✓', 'SET', '✓', '✓'],
              ['Cluster', '✓', '—', '—', '✓', '✓'],
              ['Replica group', '✓', '✓', 'SET', '✓', '✓'],
              ['Shard group', '✓', '✓', 'SET', '✓', '✓'],
              ['Connector', '✓', '✓', 'SET', '✓', '✓'],
              ['Pipeline / stage / task', '✓', '✓', 'SET', '✓', '✓'],
              ['Stream / topic / consumer', '✓', '✓', 'SET', '✓', '✓'],
              ['Model layer', '✓', '✓', '—', '✓', '✓'],
            ],
          },
        ],
      },
      {
        title: 'Control verbs',
        content: [
          {
            type: 'table',
            headers: ['Verb', 'Target'],
            rows: [
              ['REGISTER NODE', 'Register node host/port'],
              ['DRAIN NODE', 'Graceful drain'],
              ['REMOVE NODE', 'Remove from catalog'],
              ['TEST CONNECTOR', 'Health check'],
              ['DISCOVER SCHEMA FROM CONNECTOR', 'List remote resources'],
              ['RUN / PAUSE / RESUME', 'Pipeline lifecycle'],
              ['PUBLISH / SUBSCRIBE', 'Stream messaging'],
            ],
          },
        ],
      },
      {
        title: 'Binding entities to tables',
        content: [
          {
            type: 'code',
            code: `CREATE TABLE t (id Int64, data String)
ENGINE = Memory
STORAGE_UNIT local_files
SHARD_GROUP hash_by_id
REPLICA_GROUP ha_three;`,
          },
        ],
      },
      {
        title: 'Entity documentation',
        content: [
          {
            type: 'table',
            headers: ['Guide', 'Entities'],
            rows: [
              ['Data Layer', 'DATABASE, TABLE, VIEW, MATERIALIZED_VIEW → /sql-reference/entities/data-layer'],
              ['Storage Units', 'STORAGE_UNIT → /sql-reference/entities/storage-units'],
              ['Nodes & Clusters', 'NODE, CLUSTER → /sql-reference/entities/nodes-and-clusters'],
              ['Replication', 'REPLICA_GROUP → /sql-reference/entities/replication'],
              ['Sharding', 'SHARD_GROUP → /sql-reference/entities/sharding'],
              ['Connectors', 'CONNECTOR → /sql-reference/entities/connectors'],
              ['Pipelines', 'PIPELINE, STAGE, TASK, TRIGGER → /sql-reference/entities/pipelines'],
              ['Streams', 'TOPIC, STREAM, CONSUMER_GROUP → /sql-reference/entities/streams'],
            ],
          },
        ],
      },
    ],
  },

  'model-layer': {
    slug: 'model-layer',
    badge: 'MODEL LAYER',
    title: 'Model Layer SQL',
    description:
      'Mnemo SQL includes verbs and catalog objects for machine learning: feature sets, models, training jobs, tuning, deployment, and inference. See workflow pages for complete end-to-end examples.',
    heroImage: mlLifecycleBlueprint,
    heroImageAlt: 'ML lifecycle from feature set through training, deploy, and predict',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · MODEL LAYER LIFECYCLE',
    illustration: 'ml',
    illustrationTitle: 'ML Lifecycle',
    illustrationSubtitle: 'FEATURE SET → TRAIN → DEPLOY → PREDICT',
    sections: [
      {
        title: 'Quick end-to-end example',
        content: [
          {
            type: 'code',
            code: `USE model_test_db;

CREATE TABLE ml_customers (
    customer_id Int64,
    tenure Int64,
    monthly_charges Float64,
    support_calls Int64,
    churn Int64
) ENGINE = Memory;

CREATE FEATURE_SET churn_features
    FROM ml_customers
    ENTITY_KEY(customer_id)
    FEATURES(tenure, monthly_charges, support_calls)
    TARGET churn;

CREATE MODEL churn_model TYPE CLASSIFICATION;

CREATE TRAINING_JOB churn_training
    MODEL churn_model
    FEATURE_SET churn_features
    FRAMEWORK SKLEARN
    ALGORITHM RandomForestClassifier
    OBJECTIVE ACCURACY
    HYPERPARAMS(n_estimators=60, max_depth=6);

RUN TRAINING_JOB churn_training;

EVALUATE MODEL churn_model:1;
DEPLOY MODEL churn_model:1 AS churn_endpoint;

PREDICT MODEL churn_model:1 WITH (tenure=2, monthly_charges=95.0, support_calls=5);`,
          },
        ],
      },
      {
        title: 'Workflow guides',
        content: [
          {
            type: 'table',
            headers: ['Workflow', 'Description'],
            rows: [
              ['Churn classification', 'Full ML lifecycle: FEATURE_SET → TRAIN → DEPLOY → PREDICT'],
              ['ETL pipeline', 'CONNECTOR discovery → PIPELINE stages → analytical tables'],
              ['Stream ingestion', 'TOPIC → PUBLISH → SUBSCRIBE → analytics'],
            ],
          },
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Detailed walkthroughs',
            text: 'Open Workflow: ML Churn, Workflow: ETL, or Workflow: Streams in the sidebar for step-by-step SQL with prerequisites and integration test references.',
          },
        ],
      },
    ],
  },

  grammar: {
    slug: 'grammar',
    badge: 'GRAMMAR',
    title: 'Grammar Reference',
    description:
      'Mnemo SQL at the syntactic level. The authoritative implementation is the recursive-descent parser in src/Parsers/parser.cpp and the lexer in src/Parsers/lexer.cpp.',
    heroImage: queryIngestionBlueprint,
    heroImageAlt: 'Lexer and parser pipeline producing QueryAST for execution',
    heroImageCaption: 'AXONOMETRIC BLUEPRINT · PARSER PIPELINE',
    illustration: 'parser',
    illustrationTitle: 'Parser Pipeline',
    illustrationSubtitle: 'SQL TEXT → TOKENS → AST → EXECUTION',
    sections: [
      {
        title: 'QueryAST types',
        content: [
          {
            type: 'paragraph',
            text: 'Top-level QueryAST::QueryType enum includes SELECT, INSERT, CREATE, DROP, ALTER, SHOW, DESCRIBE, EXPLAIN, USE, REFRESH, REGISTER, DRAIN, REMOVE, TEST, DISCOVER, RUN, PAUSE, RESUME, PUBLISH, SUBSCRIBE, DEPLOY, PREDICT, EVALUATE, COMPARE, GENERATE.',
          },
        ],
      },
      {
        title: 'Expression AST',
        content: [
          {
            type: 'list',
            items: [
              'ASTLiteral — int, float, string, bool, null',
              'ASTColumnRef — column or table.column',
              'ASTFunction — calls and aggregates; optional OVER window',
              'ASTBinaryOp — arithmetic, comparison, AND/OR, IN',
              'ASTUnaryOp — negation, not',
              'ASTAlias — expression with alias',
              'ASTSubQueryExpr — subquery in IN or scalar context',
            ],
          },
        ],
      },
      {
        title: 'CREATE statement forms',
        content: [
          {
            type: 'table',
            headers: ['Form', 'Example'],
            rows: [
              ['Database', 'CREATE DATABASE [IF NOT EXISTS] db'],
              ['Table', 'CREATE TABLE [IF NOT EXISTS] t (c1 Type, ...) [ENGINE = e]'],
              ['Storage unit', "CREATE STORAGE_UNIT su TYPE LOCAL PATH '...'"],
              ['Connector', "CREATE CONNECTOR c TYPE REST BASE_URL '...'"],
              ['Pipeline', "CREATE PIPELINE p [OWNER 'team']"],
              ['Feature set', 'CREATE FEATURE_SET fs FROM t ENTITY_KEY(k) FEATURES(a,b) TARGET y'],
              ['Training job', 'CREATE TRAINING_JOB j MODEL m FEATURE_SET fs FRAMEWORK ...'],
            ],
          },
        ],
      },
      {
        title: 'Compatibility notes',
        content: [
          {
            type: 'callout',
            calloutType: 'note',
            title: 'Dialect resemblance',
            text: 'Mnemo SQL intentionally resembles ClickHouse/SQL analytics dialects for type names (Int64, String, DateTime), ENGINE = table clause, and USE DATABASE. Entity and model extensions are Mnemo-specific.',
          },
        ],
      },
    ],
  },
};

export const sqlPages = {
  ...coreSqlPages,
  ...entityPages,
  ...workflowPages,
};

export const allSqlPages = Object.values(sqlPages).map((page) => ({
  slug: page.slug,
  path: page.path || `/sql-reference/${page.slug}`,
  title: page.title,
  description: page.description,
  badge: page.badge,
}));
