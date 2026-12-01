// Link resolution shared by the build script (which validates every link) and the renderer (which turns a
// Markdown link into a router link). Two forms of internal link are allowed in content/docs:
//   /docs/sql-reference/statements/select#where     absolute, no ".md"
//   ../statements/select.md#where                    relative to the current file, with ".md"
// plus "#anchor" for the current page. Anything else (a bare "select", a directory path) is reported as invalid so
// that one convention is used everywhere.

export const URL_PREFIX = '/docs';

/** URL of a page from its path under content/docs: a/b/c.md -> /docs/a/b/c, a/b/index.md -> /docs/a/b. */
export function urlForFile(relFile) {
  let rel = relFile.replace(/\.md$/, '');
  if (rel === 'index') return URL_PREFIX;
  if (rel.endsWith('/index')) rel = rel.slice(0, -'/index'.length);
  return `${URL_PREFIX}/${rel}`;
}

function normalizeSegments(path) {
  const out = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return out.join('/');
}

/**
 * @param {string} target   the link target as written
 * @param {string} fromRel  the linking file's path under content/docs, e.g. "sql-reference/statements/select.md"
 * @returns {{kind: 'external'|'anchor'|'doc'|'invalid', url?: string, anchor?: string|null, hint?: string}}
 */
export function resolveDocLink(target, fromRel) {
  if (/^(https?:|mailto:|tel:)/i.test(target)) return { kind: 'external' };
  const hash = target.indexOf('#');
  const pathPart = hash === -1 ? target : target.slice(0, hash);
  const anchor = hash === -1 ? null : target.slice(hash + 1) || null;
  if (!pathPart) return { kind: 'anchor', anchor };

  if (pathPart.startsWith('/')) {
    if (pathPart !== URL_PREFIX && !pathPart.startsWith(`${URL_PREFIX}/`)) {
      return { kind: 'invalid', hint: `absolute links must start with ${URL_PREFIX}/` };
    }
    return { kind: 'doc', url: pathPart.replace(/\/+$/, '') || URL_PREFIX, anchor };
  }
  if (!pathPart.endsWith('.md')) {
    return { kind: 'invalid', hint: `use ${URL_PREFIX}/... or a relative path ending in .md` };
  }
  const fromDir = fromRel.includes('/') ? fromRel.slice(0, fromRel.lastIndexOf('/')) : '';
  const joined = normalizeSegments(fromDir ? `${fromDir}/${pathPart}` : pathPart);
  return { kind: 'doc', url: urlForFile(joined), anchor };
}
