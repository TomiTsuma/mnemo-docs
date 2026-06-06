import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Table Organization',
    items: [
      {
        icon: 'table_chart',
        title: 'Logical Data Model',
        description: 'Tables, columns, partitions, and schema evolution management.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">SCHEMA EVOLUTION</span>
              <p className="font-body-md text-on-surface-variant mt-2">Support for adding, dropping, and renaming columns without data migration using backward-compatible schema changes</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">PARTITIONING</span>
              <p className="font-body-md text-on-surface-variant mt-2">Automatic partition pruning with range, hash, and list partitioning strategies</p>
            </div>
          </div>
        )
      },
      {
        icon: 'category',
        title: 'Data Types',
        description: 'Comprehensive type system for structured and semi-structured data.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">PRIMITIVE TYPES</span>
              <p className="font-body-md text-on-surface-variant mt-1">INT8, INT16, INT32, INT64, FLOAT32, FLOAT64, DECIMAL, BOOLEAN, STRING, DATE, TIMESTAMP</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">COMPLEX TYPES</span>
              <p className="font-body-md text-on-surface-variant mt-1">ARRAY, MAP, STRUCT, VARIANT, GEOGRAPHY, UUID</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Table Features',
    items: [
      {
        icon: 'auto_awesome',
        title: 'Materialized Views',
        description: 'Pre-computed query results that automatically refresh on data changes.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Create materialized view</span><br/>
            {'CREATE MATERIALIZED VIEW daily_sales AS'}<br/>
            {'  SELECT date, SUM(amount) as total'}<br/>
            {'  FROM sales'}<br/>
            {'  GROUP BY date'}
          </div>
        )
      },
      {
        icon: 'update',
        title: 'Time Travel',
        description: 'Query historical data at any point in time using snapshot isolation.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">RETENTION PERIOD</span>
              <span className="font-code-block text-[14px] text-primary font-bold">90 days</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">SNAPSHOT GRANULARITY</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Per transaction</span>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Performance Optimizations',
    items: [
      {
        icon: 'tune',
        title: 'Statistics Collection',
        description: 'Automatic statistics gathering for query optimization.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Column-level statistics: min, max, null count, distinct count</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Histogram-based cardinality estimation</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Correlation statistics for multi-column predicates</span>
            </li>
          </ul>
        )
      }
    ]
  }
];

export default function TableFormat() {
  return (
    <ModulePage
      title="Table Format Layer"
      description="The logical organization layer that provides tables, schemas, and data type abstractions over the raw object storage, enabling efficient query planning and execution."
      sections={sections}
    />
  );
}
