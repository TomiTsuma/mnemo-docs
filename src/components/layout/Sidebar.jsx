import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import logo from '../../assets/coreoutlinelogo (1).png';

const navigation = [
  { name: 'Introduction', icon: 'info', path: '/' },
  { name: 'Getting Started', icon: 'rocket_launch', path: '/getting-started' },
  { name: 'Architecture', icon: 'schema', path: '/architecture' },
  { section: 'System Modules' },
  { name: 'Ingestion Engine', icon: 'input', path: '/ingestion-engine' },
  { name: 'Object Storage', icon: 'storage', path: '/object-storage' },
  { name: 'Table Format', icon: 'table_chart', path: '/table-format' },
  { name: 'Columnar Storage', icon: 'view_column', path: '/columnar-storage' },
  { name: 'Metadata Catalog', icon: 'catalog', path: '/metadata-catalog' },
  { name: 'Query Engine', icon: 'terminal', path: '/query-engine' },
  { name: 'Distributed Runtime', icon: 'hub', path: '/distributed-runtime' },
  { name: 'Streaming Engine', icon: 'stream', path: '/streaming-engine' },
  { name: 'Graph Engine', icon: 'account_tree', path: '/graph-engine' },
  { name: 'ML Runtime', icon: 'psychology_alt', path: '/ml-runtime' },
  { name: 'Semantic Layer', icon: 'translate', path: '/semantic-layer' },
  { name: 'AI Reasoning', icon: 'auto_awesome', path: '/ai-reasoning' },
  { name: 'Decision Engine', icon: 'precision_manufacturing', path: '/decision-engine' },
  { name: 'Security', icon: 'security', path: '/security' },
  { name: 'Multi-Tenant', icon: 'apartment', path: '/multi-tenant' },
  { name: 'Unified Execution', icon: 'layers', path: '/unified-execution' },
  { section: 'Mnemo SQL' },
  { name: 'SQL Overview', icon: 'menu_book', path: '/sql-reference' },
  { name: 'SQL Getting Started', icon: 'rocket_launch', path: '/sql-reference/getting-started' },
  { name: 'SQL Queries', icon: 'search', path: '/sql-reference/queries' },
  { name: 'SQL Entities', icon: 'hub', path: '/sql-reference/entities' },
  { name: 'Data Layer', icon: 'table_chart', path: '/sql-reference/entities/data-layer' },
  { name: 'Connectors', icon: 'link', path: '/sql-reference/entities/connectors' },
  { name: 'Pipelines', icon: 'account_tree', path: '/sql-reference/entities/pipelines' },
  { name: 'Streams', icon: 'stream', path: '/sql-reference/entities/streams' },
  { name: 'SQL Model Layer', icon: 'model_training', path: '/sql-reference/model-layer' },
  { name: 'Workflow: ML Churn', icon: 'psychology', path: '/sql-reference/workflows/churn-classification' },
  { name: 'Workflow: ETL', icon: 'sync', path: '/sql-reference/workflows/etl-pipeline' },
  { name: 'SQL Grammar', icon: 'data_object', path: '/sql-reference/grammar' },
  { section: 'Resources' },
  { name: 'Implementation Plan', icon: 'assignment', path: '/implementation' },
  { name: 'API Reference', icon: 'api', path: '/api' },
];

export default function Sidebar() {
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <aside className="w-sidebar-width h-screen fixed left-0 top-0 border-r border-outline-variant flex flex-col p-base z-40 bg-surface">
      <Link to="/" className="mb-10 px-2 pt-4 flex items-center gap-3 group">
        <img
          src={logo}
          alt="Core&Outline"
          className="w-10 h-10 rounded-full shrink-0"
        />
        <div>
          <h1 className="font-headline-sm text-headline-sm font-bold text-primary group-hover:opacity-90 transition-opacity">
            Finding Mnemo
          </h1>
          <p className="font-label-caps text-label-caps text-on-surface-variant opacity-60">
            ...by Core&Outline
          </p>
        </div>
      </Link>
      
      <nav className="flex-1 flex flex-col gap-1 overflow-y-auto">
        {navigation.map((item, index) => {
          if (item.section) {
            return (
              <div key={`section-${index}`} className="px-2 mb-2 mt-4">
                <h3 className="font-label-caps text-[10px] text-outline uppercase tracking-widest">{item.section}</h3>
              </div>
            );
          }
          
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 py-2 transition-all duration-200 ease-in-out pl-2 ${
                isActive 
                  ? 'text-primary font-bold border-l-2 border-primary bg-surface-container-low' 
                  : 'text-on-surface-variant hover:text-primary'
              }`}
              style={{ paddingLeft: isActive ? '8px' : '8px' }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.target.style.paddingLeft = '12px';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.target.style.paddingLeft = '8px';
                }
              }}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="font-body-md text-body-md">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="mt-auto border-t border-outline-variant pt-4 flex flex-col gap-2">
        <Link className="flex items-center gap-3 py-2 text-on-surface-variant pl-2 hover:text-primary transition-colors" to="/docs">
          <span className="material-symbols-outlined text-[20px]">menu_book</span>
          <span className="font-body-md text-body-md">Documentation</span>
        </Link>
        <Link className="flex items-center gap-3 py-2 text-on-surface-variant pl-2 hover:text-primary transition-colors" to="/sql-reference/grammar">
          <span className="material-symbols-outlined text-[20px]">data_object</span>
          <span className="font-body-md text-body-md">SQL Grammar</span>
        </Link>
        <Link
          to="/sql-reference"
          className="mt-4 bg-primary text-on-primary py-2 px-4 rounded font-label-caps text-label-caps hover:opacity-90 transition-opacity text-center"
        >
          SQL Reference
        </Link>
      </div>
    </aside>
  );
}
