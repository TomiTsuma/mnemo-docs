import { motion } from 'framer-motion';

export default function GettingStarted() {
  return (
    <div className="max-w-[900px] mx-auto w-full px-margin-desktop py-16">
      {/* Hero Section */}
      <motion.section 
        className="mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="font-display-lg text-display-lg text-primary mb-6">Getting Started</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
          Get up and running with Mnemo in minutes. This guide will walk you through installation, basic configuration, and your first query.
        </p>
      </motion.section>

      {/* Prerequisites */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Prerequisites</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 border border-outline-variant bg-surface">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">memory</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">System Requirements</h3>
            <ul className="font-body-md text-on-surface-variant space-y-1">
              <li>• 8GB RAM minimum (16GB recommended)</li>
              <li>• 4 CPU cores minimum</li>
              <li>• 50GB free disk space</li>
              <li>• Linux, macOS, or Windows with WSL2</li>
            </ul>
          </div>
          <div className="p-6 border border-outline-variant bg-surface">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">code</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Software Dependencies</h3>
            <ul className="font-body-md text-on-surface-variant space-y-1">
              <li>• C++17 compatible compiler</li>
              <li>• CMake 4.3 or higher</li>
              <li>• Git</li>
              <li>• (Optional) Docker for containerized deployment</li>
            </ul>
          </div>
        </div>
      </motion.section>

      {/* Installation */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Installation</h2>
        
        <div className="space-y-8">
          <div className="border-l-4 border-primary bg-surface-container-low p-6">
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Step 1: Clone the Repository</h3>
            <div className="bg-[#1A1A1B] rounded-lg p-4 font-code-block text-code-block text-white overflow-hidden">
              <code className="block text-secondary-fixed">
                {'git clone https://github.com/mnemo-systems/mnemo.git'}<br/>
                {'cd mnemo'}
              </code>
            </div>
          </div>

          <div className="border-l-4 border-primary bg-surface-container-low p-6">
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Step 2: Build from Source</h3>
            <div className="bg-[#1A1A1B] rounded-lg p-4 font-code-block text-code-block text-white overflow-hidden">
              <code className="block text-secondary-fixed">
                mkdir build && cd build<br/>
                cmake -DENABLE_TESTS=ON ..<br/>
                make -j$(nproc)
              </code>
            </div>
          </div>

          <div className="border-l-4 border-primary bg-surface-container-low p-6">
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Step 3: Start the Server</h3>
            <div className="bg-[#1A1A1B] rounded-lg p-4 font-code-block text-code-block text-white overflow-hidden">
              <code className="block text-secondary-fixed">
                {'./bin/mnemo-server --config ../config/mnemo.yaml'}
              </code>
            </div>
          </div>
        </div>
      </motion.section>

      {/* First Query */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Your First Query</h2>
        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-8">
          <p className="font-body-md text-on-surface-variant mb-6">
            Connect to the Mnemo CLI and run your first analytical query:
          </p>
          <div className="bg-[#1A1A1B] rounded-lg p-4 font-code-block text-code-block text-white overflow-hidden">
            <code className="block text-secondary-fixed">
              {'$ mnemo-cli --connect "mnemo://admin:secret@localhost:9000"'}<br/>
              <span className="text-outline"># Connected to Mnemo v0.0.1-stable</span><br/>
              <br/>
              {'mnemo> SELECT version(), cluster_status FROM system.nodes;'}<br/>
              <span className="text-tertiary-fixed-dim">| 2.4.0-stable | HEALTHY | 12 Nodes Active |</span>
            </code>
          </div>
        </div>
      </motion.section>

      {/* Next Steps */}
      <motion.section 
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Next Steps</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border border-outline-variant bg-surface hover:border-primary transition-colors">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">schema</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Explore Architecture</h3>
            <p className="font-body-md text-on-surface-variant mb-4">Learn about Mnemo's system architecture and design principles.</p>
            <a href="/architecture" className="text-primary font-label-caps text-label-caps">Learn More</a>
          </div>
          <div className="p-6 border border-outline-variant bg-surface hover:border-primary transition-colors">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">input</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Data Ingestion</h3>
            <p className="font-body-md text-on-surface-variant mb-4">Connect your data sources and start ingesting data into Mnemo.</p>
            <a href="/ingestion-engine" className="text-primary font-label-caps text-label-caps">Learn More</a>
          </div>
          <div className="p-6 border border-outline-variant bg-surface hover:border-primary transition-colors">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">code</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">SQL Reference</h3>
            <p className="font-body-md text-on-surface-variant mb-4">Master Mnemo-SQL with our comprehensive reference guide.</p>
            <a href="/sql-reference" className="text-primary font-label-caps text-label-caps">Learn More</a>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
