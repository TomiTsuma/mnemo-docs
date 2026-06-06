import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'HTTP API',
    items: [
      {
        icon: 'http',
        title: 'REST Endpoints',
        description: 'Comprehensive REST API for all database operations.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">QUERY ENDPOINT</span>
              <p className="font-body-md text-on-surface-variant mt-2">POST /api/v1/query - Execute SQL queries with JSON response format</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">STREAMING ENDPOINT</span>
              <p className="font-body-md text-on-surface-variant mt-2">GET /api/v1/stream - Server-sent events for real-time query results</p>
            </div>
          </div>
        )
      },
      {
        icon: 'code',
        title: 'Authentication',
        description: 'JWT-based authentication with API key support.',
        span: true,
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline"># Example request</span><br/>
            {'curl -X POST https://api.mnemo.io/v1/query \\'}<br/>
            {'  -H "Authorization: Bearer $TOKEN" \\'}<br/>
            {'  -d \'{"query": "SELECT * FROM users"}\''}
          </div>
        )
      }
    ]
  },
  {
    title: 'Client Libraries',
    items: [
      {
        icon: 'integration_instructions',
        title: 'Official SDKs',
        description: 'Client libraries for major programming languages.',
        content: (
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">PYTHON</span>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">JAVASCRIPT</span>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">GO</span>
            </div>
          </div>
        )
      },
      {
        icon: 'terminal',
        title: 'CLI Tool',
        description: 'Command-line interface for interactive and batch operations.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Interactive SQL shell with auto-completion</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Batch execution from SQL files</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'API Features',
    items: [
      {
        icon: 'speed',
        title: 'Performance',
        description: 'High-performance API with connection pooling and caching.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">LATENCY (P99)</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 50ms</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">CONNECTIONS</span>
              <span className="font-code-block text-[14px] text-primary font-bold">10,000+</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function APIReference() {
  return (
    <ModulePage
      title="API Reference"
      description="Comprehensive API documentation including REST endpoints, authentication, official SDKs, and CLI tools for programmatic access to Mnemo."
      sections={sections}
    />
  );
}
