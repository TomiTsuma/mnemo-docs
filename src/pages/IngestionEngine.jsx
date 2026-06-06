import ModulePage from '../components/ModulePage';
import IsometricCard from '../components/illustrations/IsometricCard';
import { storageTierStack } from '../assets/blueprint-illustrations';

const ingestionDiagram = (
  <div className="relative w-full aspect-[16/10] bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl overflow-hidden axonometric-card p-4">
    <div className="absolute inset-0 dot-grid opacity-30"></div>
    <svg className="w-full h-full text-outline" style={{ fontFamily: 'Nunito, sans-serif' }} viewBox="0 0 600 400">
      <defs>
        <marker id="blue-arrow" markerHeight="6" markerWidth="6" orient="auto" refX="0" refY="3">
          <path d="M0,0 L6,3 L0,6 Z" fill="#00328a"></path>
        </marker>
      </defs>
      {/* Sources */}
      <g transform="translate(40, 240)">
        <path d="M0 40 L80 0 L160 40 L80 80 Z" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1"></path>
        <path d="M0 20 L80 -20 L160 20 L80 60 Z" fill="white" fillOpacity="0.8" stroke="currentColor" strokeWidth="1"></path>
        <path d="M0 0 L80 -40 L160 0 L80 40 Z" fill="white" stroke="#00328a" strokeWidth="1.5"></path>
        <text className="text-[10px] font-bold fill-primary" textAnchor="middle" x="80" y="5">EXTERNAL SOURCES</text>
      </g>
      {/* Connection Path */}
      <path d="M 200 240 Q 280 240 280 160" fill="none" markerEnd="url(#blue-arrow)" stroke="#00328a" strokeDasharray="4 2" strokeWidth="2"></path>
      {/* Processing Central Cube */}
      <g transform="translate(240, 60)">
        <path d="M 40 60 L 120 20 L 200 60 L 120 100 Z" fill="white" stroke="#00328a" strokeWidth="2"></path>
        <path d="M 40 60 L 40 80 L 120 120 L 120 100" fill="white" stroke="#00328a" strokeWidth="2"></path>
        <path d="M 200 60 L 200 80 L 120 120 L 120 100" fill="white" stroke="#00328a" strokeWidth="2"></path>
        <path d="M 80 50 L 120 30 L 160 50 L 120 70 Z" fill="#dbe1ff" stroke="#00328a" strokeWidth="1"></path>
        <text className="text-[10px] font-bold fill-primary" textAnchor="middle" x="120" y="45">INGESTION ENGINE</text>
        <text className="text-[8px] fill-outline" textAnchor="middle" x="120" y="90">Source Connectors & Parsing</text>
      </g>
      {/* Metadata Overlays */}
      <g transform="translate(420, 200)">
        <rect fill="white" height="60" rx="4" stroke="currentColor" strokeDasharray="2 2" width="140" x="0" y="0"></rect>
        <text className="text-[9px] fill-outline uppercase" x="10" y="20">Telemetry</text>
        <text className="text-[11px] font-bold fill-on-surface" x="10" y="38">Latency: 0.04ms</text>
        <text className="text-[11px] font-bold fill-on-surface" x="10" y="52">Throughput: 4.2GB/s</text>
      </g>
    </svg>
    <div className="absolute bottom-6 left-6 flex gap-1">
      <div className="h-8 w-1 bg-primary animate-bounce" style={{ animationDelay: '0s' }}></div>
      <div className="h-12 w-1 bg-primary animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      <div className="h-6 w-1 bg-primary animate-bounce" style={{ animationDelay: '0.4s' }}></div>
    </div>
  </div>
);

const sections = [
  {
    title: 'Core Components',
    items: [
      {
        icon: 'hub',
        title: 'Source Connectors',
        description: 'Interfaces for Databases, APIs, Filesystems, and SDK event pipelines.',
        span: true,
        content: (
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-surface-container border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">DATABASES</span>
              <ul className="font-code-block text-[12px] text-on-surface-variant mt-2 space-y-1">
                <li>• PostgreSQL (WAL)</li>
                <li>• MongoDB Atlas</li>
                <li>• Oracle DB</li>
              </ul>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">APIS</span>
              <ul className="font-code-block text-[12px] text-on-surface-variant mt-2 space-y-1">
                <li>• REST / GraphQL</li>
                <li>• gRPC Streaming</li>
                <li>• Webhook Hub</li>
              </ul>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">FILESYSTEMS</span>
              <ul className="font-code-block text-[12px] text-on-surface-variant mt-2 space-y-1">
                <li>• S3 / Azure Blob</li>
                <li>• HDFS Nodes</li>
                <li>• Local NFS</li>
              </ul>
            </div>
          </div>
        )
      },
      {
        icon: 'terminal',
        title: 'Parsing Layer',
        description: 'Converting raw entropy into structured internal formats.',
        content: (
          <div className="mt-auto space-y-4">
            <div className="flex items-center justify-between border-b border-outline-variant pb-2">
              <span className="font-code-block text-[14px]">CSV/Parquet</span>
              <span className="font-label-caps text-[10px] text-primary">Native</span>
            </div>
            <div className="flex items-center justify-between border-b border-outline-variant pb-2">
              <span className="font-code-block text-[14px]">JSON/Avro</span>
              <span className="font-label-caps text-[10px] text-primary">Optimized</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-code-block text-[14px]">Binary Events</span>
              <span className="font-label-caps text-[10px] text-secondary">Proprietary</span>
            </div>
          </div>
        )
      },
      {
        icon: 'transform',
        title: 'Transformation Layer',
        description: 'Type conversion, schema mapping, and autonomous validation enrichment.',
        content: (
          <div className="p-4 bg-surface-container-lowest border border-dashed border-outline-variant font-code-block text-[12px] text-on-surface-variant overflow-hidden">
            <pre><span className="text-outline"># schema_map.v12</span>
transform {'{'}
  src: "raw_event"
  target: "entity_node"
  cast: "float64"
  strict: true
{'}'}</pre>
          </div>
        )
      },
      {
        icon: 'schedule',
        title: 'Ingestion Scheduler',
        description: 'Coordinating pull intervals, streaming subscriptions, and retry logic.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">PULL INTERVAL</span>
              <span className="font-code-block text-[14px] text-on-surface font-bold">500ms intervals</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">STATUS</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Checkpointing Active</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function IngestionEngine() {
  return (
    <ModulePage
      title="Ingestion Engine"
      description="The gateway for collecting data from external systems and converting it into the platform's internal execution formats. Architected for high-fidelity decision intelligence with C++ optimization."
      diagram={ingestionDiagram}
      sectionIllustration={storageTierStack}
      sectionIllustrationAlt="Downstream tiered storage stack receiving ingested data"
      sectionIllustrationCaption="AXONOMETRIC BLUEPRINT · STORAGE DESTINATION STACK"
      sections={sections}
    />
  );
}
