// Heading helpers shared by the build script (scripts/build-docs.mjs) and the renderer
// (src/docs/MarkdownView.jsx). Both must compute exactly the same anchor ids, so the logic lives here once and
// has no JSX or browser dependency.
import GithubSlugger from 'github-slugger';

const EXPLICIT_ID = /\s*\{#([A-Za-z0-9_-]+)\}\s*$/;

/**
 * Plain text of a heading's markdown: inline code, links, emphasis and the explicit `{#id}` suffix removed.
 * Underscores are kept: they belong to identifiers (DATE_TRUNC), and the anchor must read date_trunc.
 */
export function plainHeadingText(raw) {
  return raw
    .replace(EXPLICIT_ID, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*~]/g, '')
    .trim();
}

/** The explicit `{#id}` of a heading line, or null. */
export function explicitHeadingId(raw) {
  const match = raw.match(EXPLICIT_ID);
  return match ? match[1] : null;
}

/**
 * Creates an id allocator for one page. Explicit ids are taken as written; automatic ids follow GitHub's slug
 * rules with numeric de-duplication. The build script reports a page whose explicit and automatic ids collide.
 */
export function createHeadingIds() {
  const slugger = new GithubSlugger();
  return {
    next(raw) {
      const explicit = explicitHeadingId(raw);
      if (explicit) return explicit;
      return slugger.slug(plainHeadingText(raw));
    },
  };
}
