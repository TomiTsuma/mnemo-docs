import ModulePage from '../components/ModulePage';
import { storageTierStack } from '../assets/blueprint-illustrations';

const sections = [
  {
    title: 'Storage Architecture',
    items: [
      {
        icon: 'storage',
        title: 'Axon Storage Layer',
        description: 'Proprietary columnar storage format optimized for analytical workloads.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">COMPRESSION</span>
              <p className="font-body-md text-on-surface-variant mt-2">Hybrid encoding with dictionary compression for low-cardinality columns and delta encoding for high-cardinality data</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">ENCRYPTION</span>
              <p className="font-body-md text-on-surface-variant mt-2">AES-256 encryption at rest with per-file keys managed by the metadata catalog</p>
            </div>
          </div>
        )
      },
      {
        icon: 'cloud',
        title: 'Cloud-Native Integration',
        description: 'First-class support for S3, Azure Blob Storage, and Google Cloud Storage.',
        span: true,
        content: (
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="material-symbols-outlined text-primary text-[32px]">cloud_circle</span>
              <p className="font-label-caps text-[10px] text-primary mt-2">AWS S3</p>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="material-symbols-outlined text-primary text-[32px]">cloud_circle</span>
              <p className="font-label-caps text-[10px] text-primary mt-2">Azure Blob</p>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="material-symbols-outlined text-primary text-[32px]">cloud_circle</span>
              <p className="font-label-caps text-[10px] text-primary mt-2">GCS</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Tiered Memory Management',
    items: [
      {
        icon: 'layers',
        title: 'Hot-Warm-Cold Architecture',
        description: 'Automatic data tiering based on access patterns and recency.',
        span: true,
        content: (
          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-4 p-3 bg-surface-container-low border border-outline-variant rounded">
              <div className="w-3 h-3 bg-primary rounded-full"></div>
              <div className="flex-1">
                <span className="font-label-caps text-[10px] text-primary">HOT TIER</span>
                <p className="font-body-md text-on-surface-variant">NVMe SSD - Sub-millisecond latency for recent data</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 bg-surface-container-low border border-outline-variant rounded">
              <div className="w-3 h-3 bg-secondary rounded-full"></div>
              <div className="flex-1">
                <span className="font-label-caps text-[10px] text-secondary">WARM TIER</span>
                <p className="font-body-md text-on-surface-variant">SATA SSD - Millisecond latency for frequently accessed data</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 bg-surface-container-low border border-outline-variant rounded">
              <div className="w-3 h-3 bg-tertiary rounded-full"></div>
              <div className="flex-1">
                <span className="font-label-caps text-[10px] text-tertiary">COLD TIER</span>
                <p className="font-body-md text-on-surface-variant">Object Storage - Cost-effective archival with intelligent prefetch</p>
              </div>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Performance Characteristics',
    items: [
      {
        icon: 'speed',
        title: 'Throughput Optimization',
        description: 'Parallel I/O with automatic read-ahead and write-behind buffering.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">READ THROUGHPUT</span>
              <span className="font-code-block text-[14px] text-primary font-bold">4.2 GB/s</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">WRITE THROUGHPUT</span>
              <span className="font-code-block text-[14px] text-primary font-bold">2.8 GB/s</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">LATENCY (P99)</span>
              <span className="font-code-block text-[14px] text-primary font-bold">0.4 ms</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function ObjectStorage() {
  return (
    <ModulePage
      title="Object Storage Engine"
      description="The physical persistence layer of Mnemo, providing cloud-native storage with automatic tiering, compression, and encryption for optimal performance and cost efficiency."
      heroImage={storageTierStack}
      heroImageAlt="Tiered object storage stack from blob store through table format to columnar segments"
      heroImageCaption="AXONOMETRIC BLUEPRINT · STORAGE TIER STACK"
      sections={sections}
    />
  );
}
