import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { buildDocs } from './scripts/build-docs.mjs'

// Builds the navigation manifest and the search index from content/docs before the app is bundled, and again
// whenever a content file changes while the dev server runs. A build fails on a broken link or missing frontmatter;
// the dev server only reports the problem so that writing a page is not interrupted.
function docsPlugin() {
  const contentDir = path.resolve('content/docs')
  return {
    name: 'mnemo-docs',
    buildStart() {
      const result = buildDocs({ quiet: true })
      if (result.errors.length > 0 && this.environment?.config?.command === 'build') {
        this.error(`docs: ${result.errors.length} content problem(s), see above`)
      }
    },
    configureServer(server) {
      server.watcher.add(contentDir)
      const rebuild = (file) => {
        if (!file.startsWith(contentDir)) return
        if (!file.endsWith('.md') && !file.endsWith('_category_.json')) return
        buildDocs({ quiet: true })
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', rebuild).on('change', rebuild).on('unlink', rebuild)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), docsPlugin()],
})
