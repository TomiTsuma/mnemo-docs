import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Semantic Transformation',
    items: [
      {
        icon: 'translate',
        title: 'Business Concept Mapping',
        description: 'Map technical data structures to business-friendly concepts.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">SEMANTIC MAPPING</span>
              <p className="font-body-md text-on-surface-variant mt-2">Define business metrics that automatically compute from underlying data sources</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">NATURAL LANGUAGE</span>
              <p className="font-body-md text-on-surface-variant mt-2">Query data using business terminology instead of technical column names</p>
            </div>
          </div>
        )
      },
      {
        icon: 'calculate',
        title: 'Calculated Metrics',
        description: 'Define reusable business metrics with automatic dependency tracking.',
        span: true,
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Define business metric</span><br/>
            {'CREATE METRIC revenue_growth AS'}<br/>
            {'  (SUM(current_revenue) - SUM(previous_revenue))'}<br/>
            {'  / SUM(previous_revenue) * 100'}
          </div>
        )
      }
    ]
  },
  {
    title: 'Semantic Features',
    items: [
      {
        icon: 'account_tree',
        title: 'Hierarchy Management',
        description: 'Define and navigate organizational and data hierarchies.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Define hierarchy</span><br/>
            {'CREATE HIERARCHY org_structure'}<br/>
            {'FROM employees'}<br/>
            {'WITH PARENT manager_id'}
          </div>
        )
      },
      {
        icon: 'drill_down',
        title: 'Drill-Down Navigation',
        description: 'Navigate from high-level metrics to detailed breakdowns.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Automatic drill-down paths based on data relationships</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Context-aware dimension selection</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'Integration',
    items: [
      {
        icon: 'extension',
        title: 'BI Tool Integration',
        description: 'Connect semantic layer to popular BI tools seamlessly.',
        span: true,
        content: (
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">TABLEAU</span>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">POWER BI</span>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">LOOKER</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function SemanticLayer() {
  return (
    <ModulePage
      title="Semantic Layer"
      description="Business concept transformation layer that maps technical data structures to business-friendly terminology, enabling natural language queries and calculated metrics."
      sections={sections}
    />
  );
}
