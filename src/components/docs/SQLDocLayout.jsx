import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { sqlNavigation } from '../../content/sql/navigation';

const navGroups = [
  { label: 'Language', slugs: ['overview', 'getting-started', 'data-types', 'queries', 'dml', 'ddl', 'metadata', 'expressions', 'grammar'] },
  { label: 'Entities', slugs: ['entities', 'entities/data-layer', 'entities/storage-units', 'entities/nodes-and-clusters', 'entities/replication', 'entities/sharding', 'entities/connectors', 'entities/pipelines', 'entities/streams'] },
  { label: 'ML & Workflows', slugs: ['model-layer', 'workflows/churn-classification', 'workflows/etl-pipeline', 'workflows/stream-ingestion'] },
];

export default function SQLDocLayout({ badge, title, description, children, prev, next }) {
  const location = useLocation();

  return (
    <div className="flex w-full">
      <aside className="hidden xl:block w-56 shrink-0 fixed left-[280px] top-0 h-screen border-r border-outline-variant bg-surface-container-low/50 overflow-y-auto pt-24 pb-8 px-4 z-30">
        <p className="font-label-caps text-[10px] text-outline uppercase tracking-widest mb-1">Mnemo SQL</p>
        <p className="text-[10px] text-on-surface-variant mb-4">Core&Outline · DSS</p>
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="font-label-caps text-[9px] text-outline uppercase tracking-widest mb-1 px-2">{group.label}</p>
            <nav className="flex flex-col gap-0.5">
              {sqlNavigation
                .filter((item) => group.slugs.includes(item.slug))
                .map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`py-1.5 px-2 text-sm rounded transition-colors ${
                        active
                          ? 'text-primary font-semibold bg-surface-container-low'
                          : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
                      }`}
                    >
                      {item.title}
                    </Link>
                  );
                })}
            </nav>
          </div>
        ))}
      </aside>

      <div className="xl:ml-56 flex-1 max-w-[900px] mx-auto w-full px-margin-desktop py-16">
        <motion.header
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {badge && (
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-secondary-fixed text-on-secondary-fixed px-2 py-0.5 rounded text-label-caps font-label-caps">
                {badge}
              </span>
              <span className="text-outline font-label-caps text-label-caps uppercase">Mnemo · Core&Outline</span>
            </div>
          )}
          <h1 className="font-display-lg text-display-lg text-on-surface mb-6">{title}</h1>
          {description && (
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {children}
        </motion.div>

        {(prev || next) && (
          <div className="flex justify-between items-center py-12 mt-8 border-t border-outline-variant">
            {prev ? (
              <Link to={prev.path} className="group flex flex-col items-start gap-1">
                <span className="text-label-caps font-label-caps text-outline">PREVIOUS</span>
                <span className="text-body-lg group-hover:text-primary transition-colors">
                  ← {prev.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
            {next ? (
              <Link to={next.path} className="group flex flex-col items-end gap-1">
                <span className="text-label-caps font-label-caps text-outline">NEXT</span>
                <span className="text-body-lg group-hover:text-primary transition-colors">
                  {next.title} →
                </span>
              </Link>
            ) : (
              <div />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
