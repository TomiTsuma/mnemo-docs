export default function EntityTopologyDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto text-outline" viewBox="0 0 750 320" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <defs>
        <marker id="entity-arrow" markerHeight="6" markerWidth="6" orient="auto" refX="0" refY="3">
          <path d="M0,0 L6,3 L0,6 Z" fill="#fc6c29" />
        </marker>
      </defs>
      <g transform="translate(40, 40)">
        <rect x="0" y="0" width="130" height="70" rx="4" fill="white" stroke="#00328a" strokeWidth="1.5" />
        <text x="65" y="28" textAnchor="middle" className="text-[10px] fill-primary font-bold">CONNECTOR</text>
        <text x="65" y="48" textAnchor="middle" className="text-[8px] fill-outline">REST / JDBC</text>
      </g>
      <g transform="translate(300, 20)">
        <path d="M 0 40 L 80 0 L 160 40 L 80 80 Z" fill="white" stroke="#00328a" strokeWidth="1.5" />
        <text x="80" y="38" textAnchor="middle" className="text-[10px] fill-primary font-bold">PIPELINE</text>
        <text x="80" y="55" textAnchor="middle" className="text-[8px] fill-outline">Stages · Tasks</text>
      </g>
      <g transform="translate(560, 40)">
        <rect x="0" y="0" width="130" height="70" rx="4" fill="white" stroke="#00328a" strokeWidth="1.5" />
        <text x="65" y="28" textAnchor="middle" className="text-[10px] fill-primary font-bold">STREAM</text>
        <text x="65" y="48" textAnchor="middle" className="text-[8px] fill-outline">PUBLISH / SUBSCRIBE</text>
      </g>
      <path d="M 170 75 L 300 60" fill="none" stroke="#fc6c29" strokeWidth="1.5" markerEnd="url(#entity-arrow)" />
      <path d="M 460 60 L 560 75" fill="none" stroke="#fc6c29" strokeWidth="1.5" markerEnd="url(#entity-arrow)" />
      <g transform="translate(120, 180)">
        <path d="M 0 50 L 100 10 L 200 50 L 100 90 Z" fill="#dbe1ff" stroke="#00328a" strokeWidth="2" />
        <path d="M 0 50 L 0 70 L 100 110 L 100 90" fill="white" stroke="#00328a" strokeWidth="2" />
        <path d="M 200 50 L 200 70 L 100 110 L 100 90" fill="#f6f3f4" stroke="#00328a" strokeWidth="2" />
        <text x="100" y="48" textAnchor="middle" className="text-[11px] fill-primary font-bold">TABLE</text>
        <text x="100" y="68" textAnchor="middle" className="text-[8px] fill-outline">ENGINE = Memory</text>
      </g>
      <g transform="translate(430, 180)">
        <path d="M 0 50 L 100 10 L 200 50 L 100 90 Z" fill="white" stroke="currentColor" strokeWidth="1" />
        <text x="100" y="42" textAnchor="middle" className="text-[9px] fill-primary font-bold">STORAGE UNIT</text>
        <text x="100" y="58" textAnchor="middle" className="text-[8px] fill-outline">SHARD GROUP</text>
        <text x="100" y="72" textAnchor="middle" className="text-[8px] fill-outline">REPLICA GROUP</text>
      </g>
      <path d="M 320 130 L 220 180" fill="none" stroke="#737685" strokeDasharray="3" strokeWidth="1" />
      <path d="M 380 130 L 530 180" fill="none" stroke="#737685" strokeDasharray="3" strokeWidth="1" />
      <text x="375" y="290" textAnchor="middle" className="text-[9px] fill-outline">First-class catalog objects — managed via SQL DDL</text>
    </svg>
  );
}
