import { motion } from 'framer-motion';
import ArchitectureDiagram from '../components/illustrations/ArchitectureDiagram';

export default function Architecture() {
  return (
    <div className="max-w-[1200px] mx-auto w-full px-margin-desktop py-12">
      {/* Hero Section */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="font-display-lg text-display-lg text-on-surface mb-6">System Architecture</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed max-w-3xl">
          The Mnemo Decision Intelligence Operator is built as a unified platform capable of analytical processing, real-time intelligence, machine learning, graph reasoning, semantic understanding, optimization, simulation, and autonomous decision support.
        </p>
      </motion.section>

      {/* Architecture Diagram */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="relative w-full aspect-[16/10] dot-grid border border-outline-variant rounded-xl overflow-hidden p-4 flex items-center justify-center bg-white/50">
          <ArchitectureDiagram />
          <div className="absolute top-6 left-6 p-3 bg-white border border-outline-variant shadow-sm rounded">
            <p className="font-label-caps text-[10px] text-outline mb-1">NODE CLUSTER</p>
            <p className="font-body-md text-[14px] text-primary font-bold">Active & Redundant</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-outline italic text-center font-body-md">Fig 1.1: Comprehensive architectural breakdown of the Mnemo Data Life Cycle.</p>
      </motion.section>

      {/* Core Philosophy */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Core Philosophy</h2>
        <div className="border-l-4 border-primary bg-surface-container-low p-8">
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-4">
            Traditional data warehouses answer: <strong className="text-primary">What happened?</strong>
          </p>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Mnemo aims to answer:
          </p>
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
              <span>What happened?</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
              <span>Why did it happen?</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
              <span>What will happen?</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
              <span>What should we do?</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">check_circle</span>
              <span>What can the system automate?</span>
            </li>
          </ul>
        </div>
      </motion.section>

      {/* System Components Overview */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">System Components</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: 'Ingestion Engine', icon: 'input', desc: 'Data collection from external systems' },
            { name: 'Object Storage', icon: 'storage', desc: 'Physical persistence layer' },
            { name: 'Table Format', icon: 'table_chart', desc: 'Logical organization over raw objects' },
            { name: 'Columnar Storage', icon: 'view_column', desc: 'Optimized analytical storage' },
            { name: 'Metadata Catalog', icon: 'catalog', desc: 'Central intelligence registry' },
            { name: 'Query Engine', icon: 'terminal', desc: 'SQL parsing and optimization' },
            { name: 'Distributed Runtime', icon: 'hub', desc: 'Cluster coordination' },
            { name: 'Streaming Engine', icon: 'stream', desc: 'Real-time event processing' },
            { name: 'Graph Engine', icon: 'account_tree', desc: 'Relationship-based intelligence' },
            { name: 'ML Runtime', icon: 'psychology_alt', desc: 'Native ML infrastructure' },
            { name: 'Semantic Layer', icon: 'translate', desc: 'Business concept transformation' },
            { name: 'AI Reasoning', icon: 'auto_awesome', desc: 'Intelligent interpretation' },
            { name: 'Decision Engine', icon: 'precision_manufacturing', desc: 'Optimization and automation' },
            { name: 'Security', icon: 'security', desc: 'RBAC and governance' },
            { name: 'Multi-Tenant', icon: 'apartment', desc: 'Organization isolation' },
          ].map((component, index) => (
            <motion.div
              key={component.name}
              className="p-6 border border-outline-variant bg-surface hover:border-primary transition-colors"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <span className="material-symbols-outlined text-primary text-[32px] mb-3">{component.icon}</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">{component.name}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">{component.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
