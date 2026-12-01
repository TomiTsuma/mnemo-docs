import { Link } from 'react-router-dom';
import ArchitectureDiagram from '../components/illustrations/ArchitectureDiagram';
import FeatureCard from '../components/illustrations/FeatureCard';
import CodeBlock from '../components/docs/CodeBlock';

const quickStartCode = `$ curl -G "http://127.0.0.1:1143/" \\
  --data-urlencode "query=SHOW DATABASES"

$ curl -G "http://127.0.0.1:1143/" \\
  --data-urlencode "query=SELECT 1"`;

export default function DocumentationHome() {
  return (
    <div className="max-w-[900px] mx-auto w-full px-margin-desktop py-16">
      <section className="mb-16">
        <p className="font-label-caps text-label-caps text-secondary mb-4">CORE&OUTLINE · DECISION SUPPORT SYSTEM</p>
        <h1 className="font-display-lg text-display-lg text-primary mb-6">Mnemo SQL Documentation</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
          <strong className="text-on-surface">Mnemo</strong> is a Decision Support System by{' '}
          <strong className="text-on-surface">Core&Outline</strong>. This site documents{' '}
          <strong className="text-on-surface">Mnemo SQL</strong> — the unified query and control language for
          analytical SELECT statements, catalog DDL, first-class entities, pipelines, streaming, and machine learning.
        </p>
      </section>

      <section className="mb-20">
        <div className="border-l-4 border-primary bg-surface-container-low p-8 mb-10">
          <h2 className="font-headline-sm text-headline-sm mb-4">SQL-first decision workflows</h2>
          <p className="text-on-surface-variant mb-4">
            Every catalog object — tables, storage units, connectors, pipelines, feature sets, and models — is created,
            inspected, and operated through Mnemo SQL statements sent to the Mnemosyne server.
          </p>
          <p className="text-on-surface-variant">
            Start with the{' '}
            <Link to="/sql-reference" className="text-primary hover:underline">
              SQL reference overview
            </Link>{' '}
            or jump directly to{' '}
            <Link to="/sql-reference/workflows/churn-classification" className="text-primary hover:underline">
              a full ML workflow example
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="mb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-headline-md text-headline-md text-on-surface">System Architecture</h2>
          <Link to="/architecture" className="font-label-caps text-label-caps text-primary bg-primary-fixed px-3 py-1 rounded hover:opacity-90">
            Architecture docs
          </Link>
        </div>
        <div className="relative w-full aspect-[16/10] dot-grid border border-outline-variant rounded-xl overflow-hidden p-4 flex items-center justify-center bg-white/50">
          <ArchitectureDiagram />
        </div>
        <p className="mt-4 text-sm text-outline italic text-center font-body-md">
          Fig 1.1: Mnemo runtime — SQL parser, catalog, and execution layers.
        </p>
      </section>

      <section className="mb-20">
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">SQL Documentation</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
          <FeatureCard
            icon="code"
            title="Mnemo SQL Reference"
            description="Complete language spec: queries, DDL, expressions, grammar, and parser limitations."
            link="/sql-reference"
            linkText="OPEN SQL DOCS"
            className="md:col-span-2"
          />
          <FeatureCard
            icon="hub"
            title="First-Class Entities"
            description="Storage units, nodes, connectors, pipelines, and streams — each with properties and SQL examples."
            link="/sql-reference/entities"
            linkText="ENTITY GUIDES"
          />
          <FeatureCard
            icon="model_training"
            title="ML Workflows"
            description="Step-by-step churn classification, ETL pipeline, and stream ingestion workflows."
            link="/sql-reference/workflows/churn-classification"
            linkText="WORKFLOW EXAMPLES"
          />
        </div>
      </section>

      <section className="mb-20">
        <CodeBlock language="BASH" title="QUICK START · HTTP QUERY" code={quickStartCode} />
      </section>
    </div>
  );
}
