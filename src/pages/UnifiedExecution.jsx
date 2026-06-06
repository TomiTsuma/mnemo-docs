import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Unified Architecture',
    items: [
      {
        icon: 'hub',
        title: 'Single Execution Engine',
        description: 'One engine for batch, streaming, ML, and graph workloads.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">WORKLOAD UNIFICATION</span>
              <p className="font-body-md text-on-surface-variant mt-2">Execute SQL, streaming queries, ML training, and graph traversals in the same pipeline</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">RESOURCE SHARING</span>
              <p className="font-body-md text-on-surface-variant mt-2">Shared memory and compute across all workload types for optimal utilization</p>
            </div>
          </div>
        )
      },
      {
        icon: 'swap_horiz',
        title: 'Cross-Workload Joins',
        description: 'Join batch and streaming data in a single query.',
        span: true,
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Join stream with batch</span><br/>
            {'SELECT s.*, b.customer_name'}<br/>
            {'FROM stream_events s'}<br/>
            {'LEFT JOIN batch_customers b'}<br/>
            {'ON s.customer_id = b.id'}
          </div>
        )
      }
    ]
  },
  {
    title: 'Execution Features',
    items: [
      {
        icon: 'memory',
        title: 'Shared State',
        description: 'Common state management across all execution modes.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Shared materialized view</span><br/>
            {'CREATE MATERIALIZED VIEW customer_360'}<br/>
            {'AS SELECT * FROM unified_customer_view'}
          </div>
        )
      },
      {
        icon: 'tune',
        title: 'Adaptive Execution',
        description: 'Automatically choose optimal execution strategy per workload.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Automatic batch vs streaming mode selection</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Dynamic resource allocation based on workload characteristics</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'Performance',
    items: [
      {
        icon: 'speed',
        title: 'Unified Performance',
        description: 'No performance penalty for workload diversity.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">OVERHEAD</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 5%</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">WORKLOADS</span>
              <span className="font-code-block text-[14px] text-primary font-bold">4+ types</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function UnifiedExecution() {
  return (
    <ModulePage
      title="Unified Execution Architecture"
      description="Single execution engine that handles batch, streaming, ML, and graph workloads with shared state, cross-workload joins, and adaptive execution strategies."
      sections={sections}
    />
  );
}
