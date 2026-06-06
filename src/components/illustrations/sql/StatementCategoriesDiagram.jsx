export default function StatementCategoriesDiagram() {
  const categories = [
    { x: 40, y: 30, label: 'QUERY', items: 'SELECT', color: '#00328a' },
    { x: 220, y: 30, label: 'DML', items: 'INSERT', color: '#00328a' },
    { x: 400, y: 30, label: 'DDL', items: 'CREATE · DROP · ALTER', color: '#0047bb' },
    { x: 580, y: 30, label: 'METADATA', items: 'SHOW · DESCRIBE · EXPLAIN', color: '#737685' },
    { x: 130, y: 160, label: 'INFRASTRUCTURE', items: 'REGISTER · DRAIN · TEST', color: '#a63b00' },
    { x: 370, y: 160, label: 'PIPELINES', items: 'RUN · PAUSE · RESUME', color: '#a63b00' },
    { x: 580, y: 160, label: 'MODEL LAYER', items: 'DEPLOY · PREDICT · EVALUATE', color: '#0047bb' },
  ];

  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      {categories.map((cat) => (
        <g key={cat.label} transform={`translate(${cat.x}, ${cat.y})`}>
          <rect x="0" y="0" width="150" height="90" rx="4" fill="white" stroke={cat.color} strokeWidth="1.5" />
          <text x="75" y="28" textAnchor="middle" className="text-[9px] font-bold" fill={cat.color}>{cat.label}</text>
          <line x1="10" x2="140" y1="38" y2="38" stroke="#c3c6d6" strokeWidth="1" />
          <text x="75" y="58" textAnchor="middle" className="text-[8px] fill-outline">{cat.items}</text>
        </g>
      ))}
      <text x="375" y="260" textAnchor="middle" className="text-[9px] fill-outline">Mnemo SQL statement categories recognized by Parser::parse_query()</text>
    </svg>
  );
}
