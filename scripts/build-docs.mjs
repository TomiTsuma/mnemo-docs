#!/usr/bin/env node
// Builds everything the docs site needs from content/docs/**/*.md:
//   src/generated/docs-manifest.json   navigation tree, per-page metadata, headings, previous/next links
//   public/search-index.json           a serialized MiniSearch index (one entry per h2/h3 section)
// and validates the content: required frontmatter, one title per page, unique heading anchors, and every internal
// link and #anchor resolving to a real page and heading. It exits non-zero when anything is wrong, so a broken link
// fails `npm run build` instead of shipping.
//
//   node scripts/build-docs.mjs            build and validate
//   node scripts/build-docs.mjs --quiet    only print problems

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import matter from 'gray-matter';
import MiniSearch from 'minisearch';
import { createHeadingIds, plainHeadingText } from '../src/docs/headings.js';
import { URL_PREFIX, resolveDocLink, urlForFile } from '../src/docs/links.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'content', 'docs');
const MANIFEST_OUT = path.join(ROOT, 'src', 'generated', 'docs-manifest.json');
const SEARCH_OUT = path.join(ROOT, 'public', 'search-index.json');
const DEFAULT_POSITION = 1000;
const DOC_TYPES = new Set(['concept', 'guide', 'tutorial', 'reference', 'howto', 'overview']);

const posix = (p) => p.split(path.sep).join('/');

function walkMarkdown(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walkMarkdown(full));
    else if (entry.name.endsWith('.md') && !entry.name.startsWith('_')) found.push(full);
  }
  return found;
}

/** Headings of a page (h1 to h4, outside code fences) with their anchor ids, and the sections between them. */
function parseBody(body) {
  const lines = body.split(/\r?\n/);
  const ids = createHeadingIds();
  const headings = [];
  const sections = [];
  let fence = null;
  let current = { heading: null, id: null, level: 1, lines: [] };
  const flush = () => {
    if (current.lines.join('').trim() || current.heading) sections.push(current);
  };
  lines.forEach((line, index) => {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1][0];
      else if (fenceMatch[1][0] === fence) fence = null;
      current.lines.push(line);
      return;
    }
    const heading = !fence && line.match(/^(#{1,4})\s+(.+?)\s*$/);
    if (heading) {
      const level = heading[1].length;
      const id = ids.next(heading[2]);
      headings.push({ level, text: plainHeadingText(heading[2]), id, line: index + 1 });
      if (level <= 3) {
        flush();
        current = { heading: plainHeadingText(heading[2]), id, level, lines: [] };
      }
      return;
    }
    current.lines.push(line);
  });
  flush();
  return { headings, sections };
}

/** Markdown reduced to searchable plain text. Code is kept: people search for function and statement names. */
function toPlainText(markdownLines) {
  return markdownLines
    .join('\n')
    .replace(/^\s*(`{3,}|~{3,})[^\n]*$/gm, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^:::.*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[|`*_>#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readCategory(dirAbs) {
  const file = path.join(dirAbs, '_category_.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

function byPositionThenLabel(a, b) {
  return (a.position - b.position) || a.label.localeCompare(b.label);
}

/** Navigation nodes for one directory: its pages (the index page is the category's own link) and subdirectories. */
function buildNav(dirRel, pagesByDir, dirsByParent, pagesByUrl) {
  const children = [];
  for (const page of pagesByDir.get(dirRel) ?? []) {
    if (page.isIndex) continue;
    children.push({ type: 'page', label: page.label, path: page.url, position: page.position });
  }
  for (const sub of dirsByParent.get(dirRel) ?? []) {
    const indexUrl = pagesByDir.get(sub)?.find((p) => p.isIndex)?.url ?? null;
    const index = indexUrl ? pagesByUrl.get(indexUrl) : null;
    const meta = readCategory(path.join(CONTENT_DIR, sub));
    const label = meta.label ?? index?.label ?? path.basename(sub);
    const own = buildNav(sub, pagesByDir, dirsByParent, pagesByUrl);
    // `links` in _category_.json lists pages that live elsewhere (for example the entity index). They are shown under
    // the category but take no part in breadcrumbs or previous/next, which follow a page's real place.
    const links = (meta.links ?? []).map((link, i) => ({ type: 'page', link: true, label: link.label, path: link.path, position: i }));
    children.push({
      type: 'category',
      label,
      path: indexUrl,
      position: meta.position ?? index?.position ?? DEFAULT_POSITION,
      children: [...own, ...links],
    });
  }
  children.sort(byPositionThenLabel);
  return children;
}

function flattenNav(nodes, out = []) {
  for (const node of nodes) {
    if (node.link) continue;
    if (node.path) out.push(node.path);
    if (node.type === 'category') flattenNav(node.children, out);
  }
  return out;
}

function breadcrumbsFor(url, nav, trail = []) {
  for (const node of nav) {
    if (node.link) continue;
    if (node.path === url) return [...trail, { label: node.label, path: node.path }];
    if (node.type === 'category') {
      const found = breadcrumbsFor(url, node.children, [...trail, { label: node.label, path: node.path }]);
      if (found) return found;
    }
  }
  return null;
}

/** Internal links of a page: [text](target) outside code, as { target, line }. */
function internalLinks(body) {
  const links = [];
  let fence = null;
  body.split(/\r?\n/).forEach((line, index) => {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1][0];
      else if (fenceMatch[1][0] === fence) fence = null;
      return;
    }
    if (fence) return;
    const withoutCode = line.replace(/`[^`]*`/g, '');
    for (const match of withoutCode.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|tel:)/i.test(target)) continue;
      links.push({ target, line: index + 1 });
    }
  });
  return links;
}

export function buildDocs({ quiet = false } = {}) {
  const errors = [];
  const warnings = [];
  const fail = (file, message) => errors.push(`${file}: ${message}`);

  if (!fs.existsSync(CONTENT_DIR)) {
    fs.mkdirSync(CONTENT_DIR, { recursive: true });
  }

  // ── load every page ──
  const pages = [];
  for (const abs of walkMarkdown(CONTENT_DIR).sort()) {
    const rel = posix(path.relative(CONTENT_DIR, abs));
    const parsed = matter(fs.readFileSync(abs, 'utf8'));
    const { data, content } = parsed;
    if (!data.title) fail(rel, 'frontmatter is missing `title`');
    if (!data.description) fail(rel, 'frontmatter is missing `description`');
    if (data.doc_type && !DOC_TYPES.has(data.doc_type)) {
      fail(rel, `doc_type \`${data.doc_type}\` is not one of ${[...DOC_TYPES].join(', ')}`);
    }
    const { headings, sections } = parseBody(content);
    if (headings.some((h) => h.level === 1)) {
      fail(rel, 'the body has a level-1 heading; the page title comes from frontmatter, start at `##`');
    }
    const seen = new Set();
    for (const h of headings) {
      if (seen.has(h.id)) fail(rel, `heading anchor \`${h.id}\` is used twice (line ${h.line})`);
      seen.add(h.id);
    }
    pages.push({
      rel,
      url: urlForFile(rel),
      isIndex: rel === 'index.md' || rel.endsWith('/index.md'),
      dir: posix(path.dirname(rel)) === '.' ? '' : posix(path.dirname(rel)),
      title: String(data.title ?? rel),
      label: String(data.sidebar_label ?? data.title ?? rel),
      description: String(data.description ?? ''),
      docType: data.doc_type ?? null,
      requires: data.requires ?? [],
      position: Number.isFinite(data.sidebar_position) ? data.sidebar_position : DEFAULT_POSITION,
      body: content,
      headings: headings.filter((h) => h.level >= 2),
      sections,
    });
  }

  const pagesByUrl = new Map(pages.map((p) => [p.url, p]));
  const pagesByDir = new Map();
  for (const page of pages) {
    if (!pagesByDir.has(page.dir)) pagesByDir.set(page.dir, []);
    pagesByDir.get(page.dir).push(page);
  }
  const dirsByParent = new Map();
  const allDirs = new Set();
  for (const page of pages) {
    let dir = page.dir;
    while (dir) {
      allDirs.add(dir);
      dir = posix(path.dirname(dir)) === '.' ? '' : posix(path.dirname(dir));
    }
  }
  for (const dir of [...allDirs].sort()) {
    const parent = posix(path.dirname(dir)) === '.' ? '' : posix(path.dirname(dir));
    if (!dirsByParent.has(parent)) dirsByParent.set(parent, []);
    dirsByParent.get(parent).push(dir);
  }

  // ── navigation ──
  const rootIndex = pagesByUrl.get(URL_PREFIX);
  const nav = [];
  if (rootIndex) nav.push({ type: 'page', label: rootIndex.label, path: rootIndex.url, position: -1 });
  nav.push(...buildNav('', pagesByDir, dirsByParent, pagesByUrl));
  const order = flattenNav(nav);

  // ── navigation checks: every dropdown has items, and every category link points to a page ──
  const checkNav = (nodes) => {
    for (const node of nodes) {
      if (node.link && !pagesByUrl.has(node.path)) fail('_category_.json', `link \`${node.label}\` points to a missing page ${node.path}`);
      if (node.type === 'category') {
        if (node.children.length === 0) fail(node.label, 'the sidebar group has no pages under it');
        checkNav(node.children);
      }
    }
  };
  checkNav(nav);

  // ── links ──
  for (const page of pages) {
    for (const { target, line } of internalLinks(page.body)) {
      const link = resolveDocLink(target, page.rel);
      if (link.kind === 'external') continue;
      if (link.kind === 'invalid') {
        fail(`${page.rel}:${line}`, `link \`${target}\`: ${link.hint}`);
        continue;
      }
      const targetPage = link.kind === 'anchor' ? page : pagesByUrl.get(link.url);
      if (!targetPage) {
        fail(`${page.rel}:${line}`, `link \`${target}\` does not point to a page`);
        continue;
      }
      if (link.anchor && !targetPage.headings.some((h) => h.id === link.anchor)) {
        fail(`${page.rel}:${line}`, `link \`${target}\`: ${targetPage.url} has no heading with anchor \`${link.anchor}\``);
      }
    }
  }

  // ── manifest ──
  const manifestPages = {};
  for (const page of pages) {
    const at = order.indexOf(page.url);
    const link = (url) => (url ? { title: pagesByUrl.get(url).label, path: url } : null);
    manifestPages[page.url] = {
      file: `/content/docs/${page.rel}`,
      title: page.title,
      label: page.label,
      description: page.description,
      docType: page.docType,
      requires: page.requires,
      headings: page.headings.filter((h) => h.level <= 3).map(({ level, text, id }) => ({ level, text, id })),
      breadcrumbs: breadcrumbsFor(page.url, nav) ?? [{ label: page.label, path: page.url }],
      prev: at > 0 ? link(order[at - 1]) : null,
      next: at >= 0 && at < order.length - 1 ? link(order[at + 1]) : null,
    };
  }
  fs.mkdirSync(path.dirname(MANIFEST_OUT), { recursive: true });
  fs.writeFileSync(MANIFEST_OUT, JSON.stringify({ nav, pages: manifestPages }, null, 1));

  // ── search index: one entry per h2/h3 section ──
  const mini = new MiniSearch({
    fields: ['title', 'heading', 'text'],
    storeFields: ['title', 'heading', 'url', 'snippet'],
    searchOptions: { boost: { title: 3, heading: 2 }, prefix: true, fuzzy: 0.15 },
  });
  const records = [];
  for (const page of pages) {
    page.sections.forEach((section, index) => {
      const text = toPlainText(section.lines);
      if (!text && !section.heading) return;
      records.push({
        id: `${page.url}#${index}`,
        title: page.title,
        heading: section.heading ?? '',
        url: section.id ? `${page.url}#${section.id}` : page.url,
        text: index === 0 ? `${page.description} ${text}` : text,
        snippet: text.slice(0, 220),
      });
    });
  }
  mini.addAll(records);
  fs.mkdirSync(path.dirname(SEARCH_OUT), { recursive: true });
  fs.writeFileSync(SEARCH_OUT, JSON.stringify(mini));

  if (!quiet) {
    console.log(`docs: ${pages.length} pages, ${records.length} search sections`);
  }
  for (const w of warnings) console.warn(`warning: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);
  return { pages: pages.length, errors, warnings };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = buildDocs({ quiet: process.argv.includes('--quiet') });
  if (result.errors.length > 0) {
    console.error(`docs: ${result.errors.length} problem(s)`);
    process.exit(1);
  }
}
