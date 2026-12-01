/** Mnemo axonometric blueprint SVG diagrams for first-class entity pages */

function AxonBox({ x, y, w, h, label, sublabel, highlight = false }) {
  const depth = 24;
  const stroke = highlight ? '#00328a' : '#737685';
  const sw = highlight ? 2 : 1.5;
  const fillTop = highlight ? '#dbe1ff' : '#ffffff';
  const fillLeft = highlight ? '#eef2ff' : '#f6f3f4';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d={`M 0 ${depth} L ${w / 2} 0 L ${w} ${depth} L ${w / 2} ${depth * 2} Z`} fill={fillTop} stroke={stroke} strokeWidth={sw} />
      <path d={`M 0 ${depth} L 0 ${depth + h} L ${w / 2} ${depth + h + depth} L ${w / 2} ${depth * 2}`} fill={fillLeft} stroke={stroke} strokeWidth={sw} />
      <path d={`M ${w} ${depth} L ${w} ${depth + h} L ${w / 2} ${depth + h + depth} L ${w / 2} ${depth * 2}`} fill="#ffffff" stroke={stroke} strokeWidth={sw} />
      <text x={w / 2} y={depth + h / 2} textAnchor="middle" className="text-[10px] fill-primary font-bold">{label}</text>
      {sublabel && (
        <text x={w / 2} y={depth + h / 2 + 14} textAnchor="middle" className="text-[8px] fill-outline">{sublabel}</text>
      )}
    </g>
  );
}

export function DataLayerDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={40} y={40} w={140} h={50} label="DATABASE" sublabel="USE · SHOW" highlight />
      <AxonBox x={220} y={20} w={160} h={60} label="TABLE" sublabel="ENGINE = Memory" highlight />
      <AxonBox x={430} y={40} w={130} h={50} label="VIEW" sublabel="Named SELECT" />
      <AxonBox x={590} y={40} w={130} h={50} label="MAT. VIEW" sublabel="REFRESH" />
      <path d="M 180 95 L 220 80" stroke="#fc6c29" strokeWidth="2" markerEnd="url(#arr)" />
      <path d="M 380 80 L 430 90" stroke="#737685" strokeWidth="1.5" strokeDasharray="4 2" />
      <path d="M 560 90 L 590 90" stroke="#737685" strokeWidth="1.5" strokeDasharray="4 2" />
      <text x="375" y="250" textAnchor="middle" className="text-[9px] fill-outline">DATA LAYER · CATALOG OBJECTS FOR ANALYTICAL SQL</text>
      <defs>
        <marker id="arr" markerHeight="6" markerWidth="6" orient="auto" refX="5" refY="3">
          <path d="M0,0 L6,3 L0,6 Z" fill="#fc6c29" />
        </marker>
      </defs>
    </svg>
  );
}

export function StorageUnitDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={80} y={30} w={180} h={70} label="STORAGE_UNIT" sublabel="TYPE LOCAL · PATH" highlight />
      <AxonBox x={80} y={130} w={180} h={70} label="STORAGE_UNIT" sublabel="TYPE S3 · BUCKET" />
      <AxonBox x={380} y={60} w={200} h={80} label="TABLE" sublabel="STORAGE_UNIT su_local" highlight />
      <path d="M 260 95 L 380 110" stroke="#00328a" strokeWidth="2" />
      <path d="M 260 195 L 380 130" stroke="#fc6c29" strokeWidth="1.5" strokeDasharray="5 3" />
      <rect x="520" y="80" width="180" height="100" rx="4" fill="white" stroke="#737685" strokeDasharray="3 2" />
      <text x="610" y="110" textAnchor="middle" className="text-[9px] fill-outline">CAPACITY</text>
      <text x="610" y="135" textAnchor="middle" className="text-[12px] fill-primary font-bold">used / available</text>
      <text x="375" y="270" textAnchor="middle" className="text-[9px] fill-outline">PHYSICAL STORAGE ABSTRACTION · BIND ON CREATE TABLE</text>
    </svg>
  );
}

export function NodesClusterDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={280} y={20} w={160} h={55} label="CLUSTER" sublabel="SHOW · DESCRIBE" highlight />
      <AxonBox x={80} y={120} w={130} h={55} label="NODE w01" sublabel="LEADER" highlight />
      <AxonBox x={280} y={120} w={130} h={55} label="NODE w02" sublabel="FOLLOWER" />
      <AxonBox x={480} y={120} w={130} h={55} label="NODE w03" sublabel="FOLLOWER" />
      <path d="M 360 75 L 145 120" stroke="#00328a" strokeWidth="1.5" strokeDasharray="4 2" />
      <path d="M 360 75 L 345 120" stroke="#00328a" strokeWidth="1.5" strokeDasharray="4 2" />
      <path d="M 360 75 L 545 120" stroke="#00328a" strokeWidth="1.5" strokeDasharray="4 2" />
      <text x="375" y="230" textAnchor="middle" className="text-[9px] fill-primary font-bold">REGISTER · DRAIN · REMOVE</text>
      <text x="375" y="270" textAnchor="middle" className="text-[9px] fill-outline">CLUSTER TOPOLOGY · NODE LIFECYCLE VERBS</text>
    </svg>
  );
}

export function ReplicationDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={260} y={30} w={200} h={60} label="REPLICA_GROUP" sublabel="ha_three · FACTOR 3" highlight />
      <AxonBox x={100} y={140} w={140} h={50} label="REPLICA 1" sublabel="PRIMARY" highlight />
      <AxonBox x={300} y={140} w={140} h={50} label="REPLICA 2" />
      <AxonBox x={500} y={140} w={140} h={50} label="REPLICA 3" />
      <path d="M 360 90 L 170 140" stroke="#fc6c29" strokeWidth="2" />
      <path d="M 360 90 L 370 140" stroke="#00328a" strokeWidth="1.5" strokeDasharray="4 2" />
      <path d="M 360 90 L 570 140" stroke="#00328a" strokeWidth="1.5" strokeDasharray="4 2" />
      <text x="375" y="250" textAnchor="middle" className="text-[9px] fill-outline">REPLICA_GROUP ON CREATE TABLE · HIGH AVAILABILITY</text>
    </svg>
  );
}

export function ShardingDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={280} y={20} w={180} h={55} label="SHARD_GROUP" sublabel="hash_by_id" highlight />
      <AxonBox x={60} y={130} w={110} h={50} label="SHARD 0" />
      <AxonBox x={190} y={130} w={110} h={50} label="SHARD 1" />
      <AxonBox x={320} y={130} w={110} h={50} label="SHARD 2" highlight />
      <AxonBox x={450} y={130} w={110} h={50} label="SHARD 3" />
      <path d="M 370 75 L 115 130" stroke="#737685" strokeWidth="1.5" />
      <path d="M 370 75 L 245 130" stroke="#737685" strokeWidth="1.5" />
      <path d="M 370 75 L 375 130" stroke="#fc6c29" strokeWidth="2" />
      <path d="M 370 75 L 505 130" stroke="#737685" strokeWidth="1.5" />
      <text x="375" y="230" textAnchor="middle" className="text-[9px] fill-outline">DISTRIBUTE TABLE ROWS · SHARD_GROUP CLAUSE</text>
    </svg>
  );
}

export function ConnectorDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <rect x="40" y="80" width="120" height="80" rx="4" fill="white" stroke="#737685" strokeWidth="1.5" />
      <text x="100" y="115" textAnchor="middle" className="text-[9px] fill-outline">REST API</text>
      <text x="100" y="135" textAnchor="middle" className="text-[9px] fill-outline">POSTGRES</text>
      <text x="100" y="155" textAnchor="middle" className="text-[9px] fill-outline">S3</text>
      <AxonBox x={220} y={70} w={160} h={70} label="CONNECTOR" sublabel="TEST · DISCOVER" highlight />
      <AxonBox x={460} y={70} w={180} h={70} label="FROM CONNECTOR" sublabel="federated SELECT" highlight />
      <path d="M 160 120 L 220 115" stroke="#fc6c29" strokeWidth="2" />
      <path d="M 380 115 L 460 115" stroke="#00328a" strokeWidth="2" />
      <text x="375" y="240" textAnchor="middle" className="text-[9px] fill-outline">EXTERNAL SYSTEMS · SCHEMA DISCOVERY · FEDERATED QUERIES</text>
    </svg>
  );
}

export function PipelineDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={40} y={80} w={130} h={55} label="STAGE 1" sublabel="ORDER 1" />
      <AxonBox x={210} y={80} w={130} h={55} label="STAGE 2" sublabel="ORDER 2" highlight />
      <AxonBox x={380} y={80} w={130} h={55} label="STAGE 3" sublabel="ORDER 3" />
      <path d="M 170 108 L 210 108" stroke="#fc6c29" strokeWidth="2" />
      <path d="M 340 108 L 380 108" stroke="#fc6c29" strokeWidth="2" />
      <rect x="540" y="60" width="160" height="90" rx="4" fill="#eef2ff" stroke="#00328a" strokeWidth="2" />
      <text x="620" y="95" textAnchor="middle" className="text-[10px] fill-primary font-bold">PIPELINE</text>
      <text x="620" y="115" textAnchor="middle" className="text-[8px] fill-outline">RUN · PAUSE · RESUME</text>
      <text x="620" y="135" textAnchor="middle" className="text-[8px] fill-outline">TRIGGER cron</text>
      <path d="M 510 108 L 540 108" stroke="#00328a" strokeWidth="1.5" strokeDasharray="4 2" />
      <text x="375" y="230" textAnchor="middle" className="text-[9px] fill-outline">ETL · TASK DAG · SCHEDULED TRIGGERS</text>
    </svg>
  );
}

export function StreamDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={60} y={90} w={140} h={55} label="TOPIC" sublabel="PARTITIONS 4" highlight />
      <text x="130" y="60" textAnchor="middle" className="text-[8px] fill-secondary font-bold">PUBLISH</text>
      <AxonBox x={280} y={90} w={140} h={55} label="STREAM" sublabel="RETAIN 7 DAYS" highlight />
      <AxonBox x={500} y={90} w={160} h={55} label="CONSUMER_GROUP" sublabel="SUBSCRIBE · OFFSET" highlight />
      <path d="M 200 118 L 280 118" stroke="#fc6c29" strokeWidth="2" />
      <path d="M 420 118 L 500 118" stroke="#00328a" strokeWidth="2" />
      <text x="375" y="220" textAnchor="middle" className="text-[9px] fill-outline">APPEND-ONLY EVENTS · PUBLISH / SUBSCRIBE VERBS</text>
    </svg>
  );
}

export function WorkflowDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      {[
        { x: 40, label: 'TABLE', sub: 'seed data' },
        { x: 160, label: 'FEATURE_SET', sub: 'ENTITY_KEY' },
        { x: 300, label: 'TRAINING_JOB', sub: 'RUN' },
        { x: 440, label: 'MODEL:v1', sub: 'EVALUATE' },
        { x: 560, label: 'ENDPOINT', sub: 'PREDICT' },
      ].map((step, i) => (
        <g key={step.label}>
          <AxonBox x={step.x} y={100} w={110} h={50} label={step.label} sublabel={step.sub} highlight={i === 2 || i === 4} />
          {i < 4 && <path d={`M ${step.x + 110} 125 L ${step.x + 130} 125`} stroke="#fc6c29" strokeWidth="2" />}
        </g>
      ))}
      <text x="375" y="260" textAnchor="middle" className="text-[9px] fill-outline">END-TO-END ML WORKFLOW · ALL STEPS IN MNEMO SQL</text>
    </svg>
  );
}

export function ETLWorkflowDiagram() {
  return (
    <svg className="w-full max-w-[750px] h-auto" viewBox="0 0 750 280" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
      <AxonBox x={40} y={90} w={120} h={50} label="CONNECTOR" sublabel="DISCOVER" />
      <AxonBox x={200} y={90} w={120} h={50} label="PIPELINE" sublabel="STAGE 1" highlight />
      <AxonBox x={360} y={90} w={120} h={50} label="TABLE" sublabel="INSERT" highlight />
      <AxonBox x={520} y={90} w={120} h={50} label="MAT. VIEW" sublabel="REFRESH" />
      <path d="M 160 115 L 200 115" stroke="#fc6c29" strokeWidth="2" />
      <path d="M 320 115 L 360 115" stroke="#fc6c29" strokeWidth="2" />
      <path d="M 480 115 L 520 115" stroke="#00328a" strokeWidth="2" />
      <text x="375" y="220" textAnchor="middle" className="text-[9px] fill-outline">ETL PIPELINE WORKFLOW · CONNECTOR TO ANALYTICS TABLE</text>
    </svg>
  );
}
