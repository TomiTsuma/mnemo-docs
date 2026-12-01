export const sqlNavigation = [
  { path: '/sql-reference', title: 'Overview', slug: 'overview' },
  { path: '/sql-reference/getting-started', title: 'Getting Started', slug: 'getting-started' },
  { path: '/sql-reference/data-types', title: 'Data Types', slug: 'data-types' },
  { path: '/sql-reference/queries', title: 'Queries (DQL)', slug: 'queries' },
  { path: '/sql-reference/dml', title: 'Data Manipulation', slug: 'dml' },
  { path: '/sql-reference/ddl', title: 'Schema & DDL', slug: 'ddl' },
  { path: '/sql-reference/metadata', title: 'Metadata', slug: 'metadata' },
  { path: '/sql-reference/expressions', title: 'Expressions', slug: 'expressions' },
  { path: '/sql-reference/entities', title: 'Entities Overview', slug: 'entities' },
  { path: '/sql-reference/entities/data-layer', title: 'Data Layer', slug: 'entities/data-layer' },
  { path: '/sql-reference/entities/storage-units', title: 'Storage Units', slug: 'entities/storage-units' },
  { path: '/sql-reference/entities/nodes-and-clusters', title: 'Nodes & Clusters', slug: 'entities/nodes-and-clusters' },
  { path: '/sql-reference/entities/replication', title: 'Replica Groups', slug: 'entities/replication' },
  { path: '/sql-reference/entities/sharding', title: 'Shard Groups', slug: 'entities/sharding' },
  { path: '/sql-reference/entities/connectors', title: 'Connectors', slug: 'entities/connectors' },
  { path: '/sql-reference/entities/pipelines', title: 'Pipelines', slug: 'entities/pipelines' },
  { path: '/sql-reference/entities/streams', title: 'Streams', slug: 'entities/streams' },
  { path: '/sql-reference/model-layer', title: 'Model Layer', slug: 'model-layer' },
  { path: '/sql-reference/workflows/churn-classification', title: 'Workflow: ML Churn', slug: 'workflows/churn-classification' },
  { path: '/sql-reference/workflows/etl-pipeline', title: 'Workflow: ETL', slug: 'workflows/etl-pipeline' },
  { path: '/sql-reference/workflows/stream-ingestion', title: 'Workflow: Streams', slug: 'workflows/stream-ingestion' },
  { path: '/sql-reference/grammar', title: 'Grammar Reference', slug: 'grammar' },
];

export function getAdjacentPages(slug) {
  const index = sqlNavigation.findIndex((item) => item.slug === slug);
  return {
    prev: index > 0 ? sqlNavigation[index - 1] : null,
    next: index < sqlNavigation.length - 1 ? sqlNavigation[index + 1] : null,
  };
}
