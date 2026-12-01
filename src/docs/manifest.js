// The generated navigation and page metadata (scripts/build-docs.mjs writes it; `npm run dev` and `npm run build`
// run that script first). Page bodies are loaded lazily, one file at a time.
import manifest from '../generated/docs-manifest.json';

export const nav = manifest.nav;
export const pages = manifest.pages;

const loaders = import.meta.glob('/content/docs/**/*.md', { query: '?raw', import: 'default' });

export function pageFor(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/docs';
  return pages[clean] ?? null;
}

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;

export async function loadSource(page) {
  const load = loaders[page.file];
  if (!load) throw new Error(`No content file for ${page.file}`);
  const raw = await load();
  return raw.replace(FRONTMATTER, '');
}

/** True when `node` is, or contains, the page at `pathname`. */
export function containsPath(node, pathname) {
  if (node.link) return false;
  if (node.path === pathname) return true;
  return node.type === 'category' && node.children.some((child) => containsPath(child, pathname));
}
