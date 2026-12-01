import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CodeBlock from '../components/docs/CodeBlock';

const dockerComposeYaml = `services:
  mnemo:
    build: .
    image: ttsuma/mnemo:latest
    ports:
      - "1143:1143"
      - "4311:4311"
    environment:
      MNEMO_PYTHON: /opt/venv/bin/python
      MNEMO_ML_RUNTIME: /app/ml_runtime/run.py
      MNEMO_MODELS_DIR: /app/mnemo_models
    volumes:
      - mnemo_data:/tmp/mnemosyne
      - mnemo_models:/app/mnemo_models
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:1143/ping"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 10s
    restart: unless-stopped

volumes:
  mnemo_data:
  mnemo_models:`;

export default function GettingStarted() {
  return (
    <div className="max-w-[900px] mx-auto w-full px-margin-desktop py-16">
      <motion.section
        className="mb-16"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="font-label-caps text-label-caps text-secondary mb-4">CORE&OUTLINE · MNEMO</p>
        <h1 className="font-display-lg text-display-lg text-primary mb-6">Getting Started</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
          Run Mnemo locally with Docker Compose, verify the server is healthy, and send your first Mnemo SQL query
          over HTTP. The query endpoint listens on port <strong className="text-on-surface">1143</strong>.
        </p>
      </motion.section>

      <motion.section
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Prerequisites</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 border border-outline-variant bg-surface">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">deployed_code</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Required</h3>
            <ul className="font-body-md text-on-surface-variant space-y-1">
              <li>• Docker Engine 24+</li>
              <li>• Docker Compose v2 (<code className="text-sm">docker compose</code>)</li>
              <li>• Mnemo source tree (for <code className="text-sm">build: .</code>) or pull <code className="text-sm">ttsuma/mnemo:latest</code></li>
            </ul>
          </div>
          <div className="p-6 border border-outline-variant bg-surface">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">lan</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Exposed ports</h3>
            <ul className="font-body-md text-on-surface-variant space-y-1">
              <li>• <strong className="text-on-surface">1143</strong> — HTTP SQL query API</li>
              <li>• <strong className="text-on-surface">4311</strong> — auxiliary service port</li>
              <li>• Health check: <code className="text-sm">GET /ping</code></li>
            </ul>
          </div>
        </div>
      </motion.section>

      <motion.section
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Setup with Docker Compose</h2>

        <div className="space-y-10">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">
              Step 1 — Create <code className="text-primary">docker-compose.yml</code>
            </h3>
            <p className="font-body-md text-on-surface-variant mb-4">
              In the Mnemo project root, add a compose file that builds the image, mounts persistent volumes for
              catalog data and trained models, and configures the Python ML runtime:
            </p>
            <CodeBlock language="YAML" title="docker-compose.yml" code={dockerComposeYaml} />
          </div>

          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Step 2 — Start the stack</h3>
            <CodeBlock
              language="BASH"
              title="TERMINAL"
              code={`docker compose up -d

# Watch until healthy (healthcheck hits /ping)
docker compose ps`}
            />
          </div>

          <div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Step 3 — Verify the server</h3>
            <CodeBlock
              language="BASH"
              title="HEALTH CHECK"
              code={`curl -s http://127.0.0.1:1143/ping

# Optional: inspect container logs
docker compose logs -f mnemo`}
            />
          </div>
        </div>

        <div className="mt-8 border-l-4 border-primary bg-surface-container-low p-6">
          <h3 className="font-headline-sm text-headline-sm text-on-surface mb-3">Environment variables</h3>
          <ul className="font-body-md text-on-surface-variant space-y-2">
            <li>
              <code>MNEMO_PYTHON</code> — Python interpreter used by the ML runtime (<code>/opt/venv/bin/python</code>)
            </li>
            <li>
              <code>MNEMO_ML_RUNTIME</code> — Path to the training/inference runner script
            </li>
            <li>
              <code>MNEMO_MODELS_DIR</code> — Directory for serialized model artifacts (backed by the{' '}
              <code>mnemo_models</code> volume)
            </li>
          </ul>
        </div>
      </motion.section>

      <motion.section
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Your First Query</h2>
        <p className="font-body-md text-on-surface-variant mb-6">
          Send Mnemo SQL to the HTTP endpoint. No separate CLI is required — use <code>curl</code> or any HTTP client:
        </p>
        <CodeBlock
          language="BASH"
          title="HTTP GET"
          code={`curl -G "http://127.0.0.1:1143/" \\
  --data-urlencode "query=SHOW DATABASES"`}
        />
        <CodeBlock
          language="BASH"
          title="HTTP GET · SELECT"
          code={`curl -G "http://127.0.0.1:1143/" \\
  --data-urlencode "query=SELECT 1"`}
        />
        <CodeBlock
          language="SQL"
          title="MINIMAL WORKFLOW"
          code={`CREATE DATABASE IF NOT EXISTS demo;
USE demo;

CREATE TABLE events (id Int64, ts DateTime, payload String) ENGINE Memory;
INSERT INTO events VALUES (1, '2025-01-15 10:00:00', 'click');

SELECT count(*) FROM events;`}
        />
      </motion.section>

      <motion.section
        className="mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <h2 className="font-headline-md text-headline-md text-on-surface mb-8">Next Steps</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border border-outline-variant bg-surface hover:border-primary transition-colors">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">code</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">SQL Reference</h3>
            <p className="font-body-md text-on-surface-variant mb-4">
              Full Mnemo SQL syntax: queries, DDL, entities, and grammar.
            </p>
            <Link to="/sql-reference" className="text-primary font-label-caps text-label-caps">
              Open SQL docs
            </Link>
          </div>
          <div className="p-6 border border-outline-variant bg-surface hover:border-primary transition-colors">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">model_training</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">ML Workflow</h3>
            <p className="font-body-md text-on-surface-variant mb-4">
              End-to-end training and prediction once the ML runtime is configured in Compose.
            </p>
            <Link to="/sql-reference/workflows/churn-classification" className="text-primary font-label-caps text-label-caps">
              View workflow
            </Link>
          </div>
          <div className="p-6 border border-outline-variant bg-surface hover:border-primary transition-colors">
            <span className="material-symbols-outlined text-primary text-[32px] mb-3">schema</span>
            <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">Architecture</h3>
            <p className="font-body-md text-on-surface-variant mb-4">
              How the Mnemo Decision Support System runtime fits together.
            </p>
            <Link to="/architecture" className="text-primary font-label-caps text-label-caps">
              Learn more
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
