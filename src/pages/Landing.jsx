import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import IsometricCard from '../components/illustrations/IsometricCard';

export default function Landing() {
  return (
    <div className="min-h-screen">
      <section className="relative min-h-[90vh] flex items-center overflow-hidden dot-grid">
        <div className="max-w-container-max mx-auto px-margin-desktop w-full grid grid-cols-1 md:grid-cols-2 gap-margin-desktop items-center">
          <div className="z-10 py-margin-desktop">
            <span className="font-label-caps text-label-caps text-secondary mb-4 block">
              DECISION SUPPORT SYSTEM · BY CORE&OUTLINE
            </span>
            <h1 className="font-display-lg text-display-lg text-on-surface mb-6 max-w-[520px]">
              The Complete Decision Support System
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-6 max-w-[520px]">
              <strong className="text-on-surface font-semibold">Mnemo</strong> (Mnemosyne) is a Decision Support System
              by Core&Outline. Its primary interface is <strong className="text-on-surface font-semibold">Mnemo SQL</strong> — a
              unified query and control language for analytics, catalog DDL, distributed infrastructure, pipelines,
              streaming, and machine learning.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant mb-10 max-w-[520px]">
              From ad-hoc SELECT statements to training jobs and model deployment, every decision workflow is expressed
              in SQL and executed through one catalog-aware runtime.
            </p>
            <div className="flex items-center gap-base flex-wrap">
              <Link
                to="/sql-reference"
                className="bg-primary text-on-primary font-label-caps text-label-caps px-8 py-4 rounded-lg hover:opacity-90 transition-all flex items-center gap-2 group"
              >
                Mnemo SQL Reference
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
              <Link
                to="/sql-reference/getting-started"
                className="border border-outline text-primary font-label-caps text-label-caps px-8 py-4 rounded-lg hover:bg-surface-container-low transition-colors"
              >
                Run Your First Query
              </Link>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full" />
            <IsometricCard className="relative border border-outline-variant bg-surface p-base rounded-xl shadow-2xl overflow-hidden">
              <div className="bg-surface-container-lowest p-8 rounded-lg">
                <svg className="w-full h-auto" viewBox="0 0 400 300">
                  <defs>
                    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#00328a', stopOpacity: 0.1 }} />
                      <stop offset="100%" style={{ stopColor: '#00328a', stopOpacity: 0.3 }} />
                    </linearGradient>
                  </defs>
                  <path d="M50 200 L200 150 L350 200 L200 250 Z" fill="url(#grad1)" stroke="#00328a" strokeWidth="2" />
                  <path d="M50 200 L50 220 L200 270 L200 250" fill="url(#grad1)" stroke="#00328a" strokeWidth="2" />
                  <path d="M350 200 L350 220 L200 270 L200 250" fill="url(#grad1)" stroke="#00328a" strokeWidth="2" />
                  <path d="M100 120 L200 80 L300 120 L200 160 Z" fill="#dbe1ff" stroke="#00328a" strokeWidth="2" />
                  <path d="M100 120 L100 140 L200 180 L200 160" fill="#dbe1ff" stroke="#00328a" strokeWidth="2" />
                  <path d="M300 120 L300 140 L200 180 L200 160" fill="#dbe1ff" stroke="#00328a" strokeWidth="2" />
                  <line x1="200" y1="160" x2="200" y2="200" stroke="#00328a" strokeWidth="2" strokeDasharray="5,5" />
                  <circle cx="200" cy="180" r="5" fill="#fc6c29" />
                  <text x="200" y="130" textAnchor="middle" fill="#00328a" fontSize="11" fontWeight="bold" fontFamily="Nunito">MNEMO SQL</text>
                  <text x="200" y="220" textAnchor="middle" fill="#00328a" fontSize="11" fontWeight="bold" fontFamily="Nunito">DSS RUNTIME</text>
                </svg>
              </div>
              <div className="absolute top-4 right-4 bg-primary text-on-primary font-label-caps text-label-caps py-2 px-4 rounded shadow-lg z-10">
                Core&Outline
              </div>
            </IsometricCard>
          </div>
        </div>
      </section>

      <section className="py-margin-desktop bg-surface-container-lowest border-y border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-desktop">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface mb-2">One Language for Decision Workflows</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Mnemo SQL syntax covers analytical queries, schema DDL, and first-class catalog entities.
              </p>
            </div>
            <Link
              to="/sql-reference/grammar"
              className="mt-4 md:mt-0 bg-surface-container p-base rounded border border-outline-variant flex items-center gap-4 hover:border-primary transition-colors"
            >
              <span className="font-label-caps text-label-caps opacity-60">REFERENCE</span>
              <span className="font-label-caps text-label-caps font-bold text-primary">FULL GRAMMAR</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            <motion.div
              className="p-8 border border-outline-variant bg-surface hover:border-primary transition-colors group"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 w-16 h-16 flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-primary">code</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Analytical SQL</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                SELECT, INSERT, JOIN, GROUP BY, ORDER BY, and EXPLAIN — standard analytical patterns with Mnemo-specific
                placement and connector extensions.
              </p>
            </motion.div>
            <motion.div
              className="p-8 border border-outline-variant bg-surface hover:border-primary transition-colors group"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 w-16 h-16 flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-primary">hub</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">First-Class Entities</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Storage units, nodes, connectors, pipelines, and streams are catalog objects managed entirely through
                CREATE, SHOW, DESCRIBE, and control verbs — not a separate admin API.
              </p>
            </motion.div>
            <motion.div
              className="p-8 border border-outline-variant bg-surface hover:border-primary transition-colors group"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 w-16 h-16 flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-primary">model_training</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Model Layer SQL</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Feature sets, training jobs, tuning, deployment, and PREDICT — full ML lifecycles expressed as SQL
                statements with reproducible catalog metadata.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-32 bg-primary relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 dot-grid"
          style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)' }}
        />
        <div className="max-w-container-max mx-auto px-margin-desktop text-center relative z-10">
          <p className="font-label-caps text-label-caps text-on-primary/80 mb-4">CORE&OUTLINE · MNEMO</p>
          <h2 className="font-display-lg text-display-lg text-on-primary mb-6">Start with the SQL syntax reference</h2>
          <p className="font-body-lg text-on-primary/90 max-w-2xl mx-auto mb-10">
            This documentation describes Mnemo SQL in detail — statement grammar, entity properties, worked examples,
            and end-to-end workflow scripts you can run against a Mnemosyne server.
          </p>
          <div className="flex flex-col md:flex-row justify-center gap-base">
            <Link
              to="/sql-reference"
              className="bg-on-primary text-primary font-label-caps text-label-caps px-10 py-5 rounded-lg hover:bg-primary-fixed-dim transition-colors"
            >
              Open SQL Documentation
            </Link>
            <Link
              to="/sql-reference/workflows/churn-classification"
              className="border border-on-primary/30 text-on-primary font-label-caps text-label-caps px-10 py-5 rounded-lg hover:bg-on-primary/10 transition-colors"
            >
              ML Workflow Example
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
