export default function ParserPipelineDiagram() {
  return (
    <svg className="w-full max-w-[700px] h-auto text-outline" viewBox="0 0 700 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <defs>
        <marker id="sql-arrow" markerHeight="6" markerWidth="6" orient="auto" refX="0" refY="3">
          <path d="M0,0 L6,3 L0,6 Z" fill="#00328a" />
        </marker>
      </defs>
      <text x="350" y="24" textAnchor="middle" className="text-[11px] fill-primary font-bold">PARSER PIPELINE</text>
      {[
        { x: 30, label: 'SQL TEXT', sub: 'Query string' },
        { x: 170, label: 'LEXER', sub: 'Token stream' },
        { x: 310, label: 'PARSER', sub: 'QueryAST' },
        { x: 450, label: 'ANALYZER', sub: 'Validated plan' },
        { x: 590, label: 'EXECUTOR', sub: 'Results' },
      ].map((node, i) => (
        <g key={node.label} transform={`translate(${node.x}, 80)`}>
          <path d="M 0 50 L 60 20 L 120 50 L 60 80 Z" fill="white" stroke={i === 4 ? '#00328a' : 'currentColor'} strokeWidth={i === 4 ? 2 : 1} />
          <path d="M 0 50 L 0 65 L 60 95 L 60 80" fill="#f6f3f4" stroke={i === 4 ? '#00328a' : 'currentColor'} strokeWidth={i === 4 ? 2 : 1} />
          <path d="M 120 50 L 120 65 L 60 95 L 60 80" fill="#e5e2e3" stroke={i === 4 ? '#00328a' : 'currentColor'} strokeWidth={i === 4 ? 2 : 1} />
          <text x="60" y="52" textAnchor="middle" className="text-[9px] fill-primary font-bold">{node.label}</text>
          <text x="60" y="68" textAnchor="middle" className="text-[7px] fill-outline">{node.sub}</text>
        </g>
      ))}
      {[90, 230, 370, 510].map((x) => (
        <path key={x} d={`M ${x + 60} 105 L ${x + 110} 105`} fill="none" stroke="#fc6c29" strokeWidth="2" markerEnd="url(#sql-arrow)" />
      ))}
      <rect x="80" y="200" width="540" height="50" rx="4" fill="white" stroke="#00328a" strokeWidth="1.5" />
      <text x="350" y="222" textAnchor="middle" className="text-[9px] fill-outline">SELECT · INSERT · CREATE · SHOW · EXPLAIN · DEPLOY · PREDICT · …</text>
      <text x="350" y="238" textAnchor="middle" className="text-[8px] fill-primary">Top-level QueryAST::QueryType enum</text>
    </svg>
  );
}
