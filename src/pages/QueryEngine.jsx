import ModulePage from '../components/ModulePage';
import { queryDagExecution, queryIngestionBlueprint } from '../assets/blueprint-illustrations';

const sections = [
  {
    title: 'Query Pipeline',
    items: [
      {
        icon: 'code',
        title: 'SQL Parser',
        description: 'Builds AST representation from SQL text.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- SQL Input</span><br/>
            {'SELECT name, age FROM users WHERE age > 25'}
          </div>
        )
      },
      {
        icon: 'account_tree',
        title: 'Logical Optimizer',
        description: 'Performs predicate pushdown, projection pruning, join reordering.',
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[16px]">check</span>
              <span>Predicate pushdown</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[16px]">check</span>
              <span>Projection pruning</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[16px]">check</span>
              <span>Join reordering</span>
            </li>
          </ul>
        )
      },
      {
        icon: 'settings_suggest',
        title: 'Physical Planner',
        description: 'Chooses hash joins, merge joins, aggregation strategies.',
        content: (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="p-2 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">HASH JOIN</span>
            </div>
            <div className="p-2 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">MERGE JOIN</span>
            </div>
          </div>
        )
      },
      {
        icon: 'flash_on',
        title: 'Vectorized Execution',
        description: 'Processes data in batches instead of rows for maximum throughput.',
        span: true,
        content: (
          <div className="mt-4 flex items-center gap-4">
            <div className="flex-1">
              <span className="font-label-caps text-[10px] text-outline">BATCH SIZE</span>
              <p className="font-code-block text-[14px] text-primary font-bold">1024 rows</p>
            </div>
            <div className="flex-1">
              <span className="font-label-caps text-[10px] text-outline">SIMD</span>
              <p className="font-code-block text-[14px] text-primary font-bold">AVX-512 Enabled</p>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function QueryEngine() {
  return (
    <ModulePage
      title="Query Engine"
      description="Transforms user queries into executable computation graphs with vectorized execution for maximum performance."
      heroImage={queryDagExecution}
      heroImageAlt="Query execution DAG with vector scan, shuffle, and aggregate stages"
      heroImageCaption="AXONOMETRIC BLUEPRINT · QUERY EXECUTION DAG"
      sectionIllustration={queryIngestionBlueprint}
      sectionIllustrationAlt="SQL parsing pipeline from input through AST to execution"
      sectionIllustrationCaption="AXONOMETRIC BLUEPRINT · PARSER PIPELINE"
      sections={sections}
    />
  );
}
