function IsometricBox({ x, y, w, h, label, sub, highlight }) {
  const stroke = highlight ? '#00328a' : '#737685';
  const sw = highlight ? 2 : 1;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d={`M 0 ${h * 0.5} L ${w * 0.5} 0 L ${w} ${h * 0.5} L ${w * 0.5} ${h} Z`} fill="white" stroke={stroke} strokeWidth={sw} />
      <path d={`M 0 ${h * 0.5} L 0 ${h * 0.65} L ${w * 0.5} ${h + h * 0.15} L ${w * 0.5} ${h}`} fill="#f6f3f4" stroke={stroke} strokeWidth={sw} />
      <path d={`M ${w} ${h * 0.5} L ${w} ${h * 0.65} L ${w * 0.5} ${h + h * 0.15} L ${w * 0.5} ${h}`} fill="#e5e2e3" stroke={stroke} strokeWidth={sw} />
      <text x={w * 0.5} y={h * 0.45} textAnchor="middle" className="text-[9px] fill-primary font-bold">{label}</text>
      <text x={w * 0.5} y={h * 0.62} textAnchor="middle" className="text-[7px] fill-outline">{sub}</text>
    </g>
  );
}

export default function DAGExecutionDiagram() {
  return (
    <svg className="w-full max-w-[800px] h-auto" viewBox="0 0 800 400">
      <path d="M200 300 L400 200" fill="none" stroke="#737685" strokeDasharray="4" strokeWidth="1.5" />
      <path d="M600 300 L400 200" fill="none" stroke="#737685" strokeDasharray="4" strokeWidth="1.5" />
      <path d="M400 200 L400 100" fill="none" stroke="#0047BB" strokeWidth="2.5" />
      <IsometricBox x={310} y={50} w={180} h={60} label="Final Aggregate" sub="Global Result Merging" highlight />
      <IsometricBox x={330} y={170} w={140} h={50} label="Shuffle" sub="Grid Re-partitioning" />
      <IsometricBox x={80} y={270} w={140} h={50} label="Vector Scan" sub="Worker node #01" />
      <IsometricBox x={580} y={270} w={140} h={50} label="Vector Scan" sub="Worker node #02" />
    </svg>
  );
}
