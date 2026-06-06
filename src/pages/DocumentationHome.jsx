import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ArchitectureDiagram from '../components/illustrations/ArchitectureDiagram';
import FeatureCard from '../components/illustrations/FeatureCard';

export default function DocumentationHome() {
  return (
    <div className="max-w-[900px] mx-auto w-full px-margin-desktop py-16">
      {/* Hero Section */}
      <section className="mb-16">
        <h1 className="font-display-lg text-display-lg text-primary mb-6">Finding Mnemo: Analytical Database Documentation</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
          A high-performance, distributed decision support system engineered from the first line of code for massive analytical workloads. Mnemo provides technical precision and structural integrity for the modern data stack.
        </p>
      </section>

      {/* Introductory Section */}
      <section className="mb-20">
        <div className="border-l-4 border-primary bg-surface-container-low p-8 mb-10">
          <h2 className="font-headline-sm text-headline-sm mb-4">The "Scratch-Built" Philosophy</h2>
          <p className="text-on-surface-variant mb-4">
            Unlike traditional databases that iterate on legacy storage engines, Mnemo is built from the ground up using a proprietary **Axon Storage Layer**. Every component—from the query optimizer to the distributed consensus protocol—is optimized for high-concurrency analytical queries.
          </p>
          <p className="text-on-surface-variant">
            Our Decision Support System (DSS) architecture eliminates the overhead of general-purpose RDBMS, delivering raw performance where it matters most: deep analysis.
          </p>
        </div>
      </section>

      {/* Detailed Architecture Diagram */}
      <section className="mb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-headline-md text-headline-md text-on-surface">System Architecture</h2>
          <span className="font-label-caps text-label-caps text-primary bg-primary-fixed px-3 py-1 rounded">Protocol v2.1</span>
        </div>
        <div className="relative w-full aspect-[16/10] dot-grid border border-outline-variant rounded-xl overflow-hidden p-4 flex items-center justify-center bg-white/50">
          <ArchitectureDiagram />
          <div className="absolute top-6 left-6 p-3 bg-white border border-outline-variant shadow-sm rounded">
            <p className="font-label-caps text-[10px] text-outline mb-1">NODE CLUSTER</p>
            <p className="font-body-md text-[14px] text-primary font-bold">Active & Redundant</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-outline italic text-center font-body-md">Fig 1.1: Comprehensive architectural breakdown of the Mnemo Data Life Cycle.</p>
      </section>

      {/* Quick Links Grid */}
      <section className="mb-20">
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Quick Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          <FeatureCard
            icon="hub"
            title="Distributed Setup"
            description="Learn how to deploy Mnemo across multi-region clusters with automated partitioning."
            link="/architecture"
            linkText="EXPLORE SETUP"
          />
          <FeatureCard
            icon="storage"
            title="Storage Architecture"
            description="Deep dive into the Axon columnar storage format and Tiered Memory management."
            link="/architecture"
            linkText="STORAGE INTERNALS"
          />
          <FeatureCard
            icon="code"
            title="SQL Reference & Functions"
            description="Complete Mnemo SQL documentation: queries, DDL, entities, model layer, and grammar reference."
            link="/sql-reference"
            linkText="VIEW LANGUAGE SPEC"
            className="md:col-span-2"
          />
        </div>
      </section>

      {/* Technical Note */}
      <section className="mb-20">
        <div className="bg-[#1A1A1B] rounded-lg p-6 font-code-block text-code-block text-white overflow-hidden relative">
          <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
            <span className="font-label-caps text-label-caps text-outline uppercase tracking-widest">Quick Start CLI</span>
            <span className="material-symbols-outlined text-[18px] cursor-pointer hover:text-primary">content_copy</span>
          </div>
          <code className="block text-secondary-fixed">
            $ mnemo-cli --connect "mnemo://admin:secret@localhost:9000"<br/>
            <span className="text-outline"># Running health check...</span><br/>
            $ SELECT version(), cluster_status FROM system.nodes;<br/>
            <span className="text-tertiary-fixed-dim">| 2.4.0-stable | HEALTHY | 12 Nodes Active |</span>
          </code>
        </div>
      </section>
    </div>
  );
}
