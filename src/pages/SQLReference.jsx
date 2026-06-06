import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Mnemo-SQL Language',
    items: [
      {
        icon: 'code',
        title: 'SQL Dialect',
        description: 'Extended SQL with analytical and decision intelligence features.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">STANDARD SQL</span>
              <p className="font-body-md text-on-surface-variant mt-2">Full ANSI SQL:2016 compliance with PostgreSQL compatibility mode</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">ANALYTICAL EXTENSIONS</span>
              <p className="font-body-md text-on-surface-variant mt-2">Window functions, advanced aggregations, and statistical functions</p>
            </div>
          </div>
        )
      },
      {
        icon: 'functions',
        title: 'Function Library',
        description: 'Comprehensive built-in functions for data transformation.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">AGGREGATION</span>
              <p className="font-body-md text-on-surface-variant mt-1">SUM, AVG, COUNT, STDDEV, PERCENTILE</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">STRING</span>
              <p className="font-body-md text-on-surface-variant mt-1">REGEX_REPLACE, SPLIT, CONCAT, TRIM</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Advanced Features',
    items: [
      {
        icon: 'window',
        title: 'Window Functions',
        description: 'Advanced analytical queries with window frames.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Window function example</span><br/>
            {'SELECT name, salary,'}<br/>
            {'  AVG(salary) OVER (PARTITION BY dept) as dept_avg'}<br/>
            {'FROM employees'}
          </div>
        )
      },
      {
        icon: 'join_inner',
        title: 'Advanced Joins',
        description: 'Support for complex join patterns and optimizations.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Lateral joins for correlated subqueries</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Array unnesting and semi-joins</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'Decision Intelligence',
    items: [
      {
        icon: 'psychology',
        title: 'ML Functions',
        description: 'Built-in machine learning functions for predictive analytics.',
        span: true,
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- ML prediction function</span><br/>
            {'SELECT PREDICT(churn_model, features)'}<br/>
            {'FROM customer_data'}
          </div>
        )
      }
    ]
  }
];

export default function SQLReference() {
  return (
    <ModulePage
      title="SQL Reference"
      description="Comprehensive guide to Mnemo-SQL, including standard SQL compliance, analytical extensions, window functions, advanced joins, and built-in machine learning functions."
      sections={sections}
    />
  );
}
