export default function ArchitectureDiagram() {
  return (
    <svg className="w-full h-full text-outline" style={{ fontFamily: 'Nunito, sans-serif' }} viewBox="0 0 800 500">
      <defs>
        <marker id="arrowhead" markerHeight="7" markerWidth="10" orient="auto" refX="0" refY="3.5">
          <polygon fill="#00328a" points="0 0, 10 3.5, 0 7"></polygon>
        </marker>
      </defs>
      
      {/* Ingestion Section (Bottom Left) */}
      <g transform="translate(50, 300)">
        <path d="M 0 60 L 150 0 L 300 60 L 150 120 Z" fill="white" fillOpacity="0.5" stroke="currentColor" strokeWidth="1"></path>
        <path d="M 0 40 L 150 -20 L 300 40 L 150 100 Z" fill="white" fillOpacity="0.5" stroke="currentColor" strokeWidth="1"></path>
        <path d="M 0 20 L 150 -40 L 300 20 L 150 80 Z" fill="white" fillOpacity="0.8" stroke="#00328a" strokeWidth="1.5"></path>
        <text className="text-[12px] font-bold fill-primary" textAnchor="middle" x="150" y="25">INGESTION LAYER</text>
        <text className="text-[9px] fill-outline" textAnchor="middle" x="150" y="45">Kafka / S3 / Pulsar</text>
      </g>
      
      {/* Flow Lines (Ingestion to Engine) */}
      <path d="M 270 300 C 350 300, 350 180, 400 180" fill="none" markerEnd="url(#arrowhead)" stroke="#00328a" strokeDasharray="4 2" strokeWidth="2"></path>
      
      {/* Query Engine Section (Top Middle) */}
      <g transform="translate(350, 50)">
        <path d="M 50 80 L 150 30 L 250 80 L 150 130 Z" fill="white" stroke="#00328a" strokeWidth="2"></path>
        <path d="M 50 80 L 50 100 L 150 150 L 150 130" fill="white" stroke="#00328a" strokeWidth="2"></path>
        <path d="M 250 80 L 250 100 L 150 150 L 150 130" fill="white" stroke="#00328a" strokeWidth="2"></path>
        <line stroke="currentColor" strokeDasharray="2 2" strokeWidth="0.5" x1="100" x2="200" y1="80" y2="80"></line>
        <circle cx="150" cy="80" fill="none" r="15" stroke="#00328a" strokeWidth="1"></circle>
        <text className="text-[12px] font-bold fill-primary" textAnchor="middle" x="150" y="65">QUERY ENGINE</text>
        <text className="text-[9px] fill-outline" textAnchor="middle" x="150" y="115">Vectorized Execution</text>
      </g>
      
      {/* Flow Lines (Engine to Storage) */}
      <path d="M 550 140 C 600 140, 600 280, 650 280" fill="none" markerEnd="url(#arrowhead)" stroke="#00328a" strokeDasharray="4 2" strokeWidth="2"></path>
      
      {/* Storage Section (Right) */}
      <g transform="translate(580, 250)">
        <path d="M 0 50 L 80 10 L 160 50 L 80 90 Z" fill="white" stroke="currentColor" strokeWidth="1"></path>
        <path d="M 0 50 L 0 70 L 80 110 L 80 90" fill="white" stroke="currentColor" strokeWidth="1"></path>
        <path d="M 160 50 L 160 70 L 80 110 L 80 90" fill="white" stroke="currentColor" strokeWidth="1"></path>
        <path d="M 20 20 L 100 -20 L 180 20 L 100 60 Z" fill="white" stroke="#00328a" strokeWidth="1.5"></path>
        <path d="M 20 20 L 20 40 L 100 80 L 100 60" fill="white" stroke="#00328a" strokeWidth="1.5"></path>
        <path d="M 180 20 L 180 40 L 100 80 L 100 60" fill="white" stroke="#00328a" strokeWidth="1.5"></path>
        <text className="text-[12px] font-bold fill-primary" textAnchor="middle" x="100" y="15">AXON STORAGE</text>
        <text className="text-[9px] fill-outline" textAnchor="middle" x="100" y="40">Columnar Format</text>
      </g>
      
      {/* Monitor/Analyze/Manage Box Labels */}
      <g transform="translate(400, 380)">
        <rect fill="white" height="25" rx="2" stroke="currentColor" strokeWidth="0.5" width="120" x="0" y="0"></rect>
        <text className="text-[9px] fill-outline font-bold" textAnchor="middle" x="60" y="16">MONITOR</text>
        <rect fill="white" height="25" rx="2" stroke="currentColor" strokeWidth="0.5" width="120" x="0" y="35"></rect>
        <text className="text-[9px] fill-outline font-bold" textAnchor="middle" x="60" y="51">ANALYZE</text>
        <rect fill="white" height="25" rx="2" stroke="currentColor" strokeWidth="0.5" width="120" x="0" y="70"></rect>
        <text className="text-[9px] fill-outline font-bold" textAnchor="middle" x="60" y="86">MANAGE</text>
      </g>
    </svg>
  );
}
