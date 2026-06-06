import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'AI-Powered Intelligence',
    items: [
      {
        icon: 'auto_awesome',
        title: 'Intelligent Query Interpretation',
        description: 'AI-powered understanding of natural language and intent.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">NLP ENGINE</span>
              <p className="font-body-md text-on-surface-variant mt-2">Convert natural language questions into optimized SQL queries with context understanding</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">INTENT RECOGNITION</span>
              <p className="font-body-md text-on-surface-variant mt-2">Identify user intent from vague queries and suggest relevant data sources</p>
            </div>
          </div>
        )
      },
      {
        icon: 'lightbulb',
        title: 'Query Suggestions',
        description: 'Proactive suggestions for query optimization and insights.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">OPTIMIZATION</span>
              <p className="font-body-md text-on-surface-variant mt-1">Suggest indexes, materialized views, and query rewrites</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">INSIGHTS</span>
              <p className="font-body-md text-on-surface-variant mt-1">Proactively surface anomalies and patterns</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'AI Features',
    items: [
      {
        icon: 'chat',
        title: 'Conventional Query Interface',
        description: 'Chat-based interface for interactive data exploration.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Natural language query</span><br/>
            {'User: "Show me sales trends by region"'}<br/>
            {'AI: SELECT region, date, SUM(amount)'}<br/>
            {'     FROM sales'}<br/>
            {'     GROUP BY region, date'}
          </div>
        )
      },
      {
        icon: 'analytics',
        title: 'Anomaly Detection',
        description: 'Automatically detect and alert on data anomalies.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Statistical anomaly detection with configurable thresholds</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>ML-based pattern recognition for complex anomalies</span>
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
        title: 'Response Time',
        description: 'AI-powered responses with minimal latency.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">QUERY GENERATION</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 500ms</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">ACCURACY</span>
              <span className="font-code-block text-[14px] text-primary font-bold">95%+</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function AIReasoning() {
  return (
    <ModulePage
      title="AI Reasoning Layer"
      description="Intelligent interpretation layer that uses AI to understand natural language queries, provide optimization suggestions, and detect anomalies automatically."
      sections={sections}
    />
  );
}
