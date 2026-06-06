export const sqlNavigation = [
  { path: '/sql-reference', title: 'Overview', slug: 'overview' },
  { path: '/sql-reference/getting-started', title: 'Getting Started', slug: 'getting-started' },
  { path: '/sql-reference/data-types', title: 'Data Types', slug: 'data-types' },
  { path: '/sql-reference/queries', title: 'Queries (DQL)', slug: 'queries' },
  { path: '/sql-reference/dml', title: 'Data Manipulation', slug: 'dml' },
  { path: '/sql-reference/ddl', title: 'Schema & DDL', slug: 'ddl' },
  { path: '/sql-reference/metadata', title: 'Metadata', slug: 'metadata' },
  { path: '/sql-reference/expressions', title: 'Expressions', slug: 'expressions' },
  { path: '/sql-reference/entities', title: 'First-Class Entities', slug: 'entities' },
  { path: '/sql-reference/model-layer', title: 'Model Layer', slug: 'model-layer' },
  { path: '/sql-reference/grammar', title: 'Grammar Reference', slug: 'grammar' },
];

export function getAdjacentPages(slug) {
  const index = sqlNavigation.findIndex((item) => item.slug === slug);
  return {
    prev: index > 0 ? sqlNavigation[index - 1] : null,
    next: index < sqlNavigation.length - 1 ? sqlNavigation[index + 1] : null,
  };
}
