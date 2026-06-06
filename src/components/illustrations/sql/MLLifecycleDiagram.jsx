export default function MLLifecycleDiagram() {
  const steps = [
    { x: 30, label: 'FEATURE_SET', sub: 'FROM table' },
    { x: 175, label: 'MODEL', sub: 'TYPE CLASSIFICATION' },
    { x: 320, label: 'TRAINING_JOB', sub: 'RUN' },
    { x: 465, label: 'EVALUATE', sub: 'Metrics' },
    { x: 610, label: 'PREDICT', sub: 'Inference' },
  ];

  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 200" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <defs>
        <marker id="ml-arrow" markerHeight="6" markerWidth="6" orient="auto" refX="0" refY="3">
          <path d="M0,0 L6,3 L0,6 Z" fill="#0047BB" />
        </marker>
      </defs>
      {steps.map((step, i) => (
        <g key={step.label}>
          <g transform={`translate(${step.x}, 60)`}>
            <rect x="0" y="0" width="120" height="55" rx="4" fill={i === 4 ? '#dbe1ff' : 'white'} stroke="#00328a" strokeWidth={i === 4 ? 2 : 1} />
            <text x="60" y="22" textAnchor="middle" className="text-[8px] fill-primary font-bold">{step.label}</text>
            <text x="60" y="40" textAnchor="middle" className="text-[7px] fill-outline">{step.sub}</text>
          </g>
          {i < steps.length - 1 && (
            <path
              d={`M ${step.x + 120} 87 L ${steps[i + 1].x} 87`}
              fill="none"
              stroke="#fc6c29"
              strokeWidth="2"
              markerEnd="url(#ml-arrow)"
            />
          )}
        </g>
      ))}
      <text x="375" y="160" textAnchor="middle" className="text-[9px] fill-outline">DEPLOY MODEL … AS endpoint between EVALUATE and PREDICT</text>
    </svg>
  );
}
