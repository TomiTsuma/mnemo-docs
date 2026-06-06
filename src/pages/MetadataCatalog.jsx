import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Catalog Architecture',
    items: [
      {
        icon: 'catalog',
        title: 'Central Metadata Registry',
        description: 'Single source of truth for all database objects and their relationships.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">SCHEMA REGISTRY</span>
              <p className="font-body-md text-on-surface-variant mt-2">Stores table schemas, column definitions, data types, and constraints with version tracking</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">LOCATION TRACKING</span>
              <p className="font-body-md text-on-surface-variant mt-2">Maps logical objects to physical storage locations across tiers and cloud providers</p>
            </div>
          </div>
        )
      },
      {
        icon: 'history',
        title: 'Version Control',
        description: 'Track all schema changes and data modifications with full history.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">HISTORY DEPTH</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Unlimited</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">SNAPSHOT ISOLATION</span>
              <span className="font-code-block text-[14px] text-primary font-bold">ACID compliant</span>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Metadata Features',
    items: [
      {
        icon: 'search',
        title: 'Intelligent Discovery',
        description: 'AI-powered metadata search and relationship mapping.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Find related tables</span><br/>
            {'SELECT * FROM system.related_tables WHERE table_name = \'users\''}
          </div>
        )
      },
      {
        icon: 'lineage',
        title: 'Data Lineage',
        description: 'Track data flow from source to destination across transformations.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Column-level lineage tracking</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Transformation dependency graph</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Impact analysis for schema changes</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'Performance',
    items: [
      {
        icon: 'speed',
        title: 'Caching Layer',
        description: 'In-memory cache for frequently accessed metadata.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">CACHE HIT RATE</span>
              <span className="font-code-block text-[14px] text-primary font-bold">99.2%</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">LATENCY (P99)</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 1ms</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function MetadataCatalog() {
  return (
    <ModulePage
      title="Metadata Catalog"
      description="The central intelligence registry that maintains all schema information, data locations, and relationships, enabling efficient query planning and data governance."
      sections={sections}
    />
  );
}
