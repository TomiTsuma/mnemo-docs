import { Children, isValidElement, lazy, Suspense, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import rehypeHighlight from 'rehype-highlight';
import bash from 'highlight.js/lib/languages/bash';
import cpp from 'highlight.js/lib/languages/cpp';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import ini from 'highlight.js/lib/languages/ini';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import { Link } from 'react-router-dom';
import { remarkAdmonitions, remarkHeadingIds } from './remarkPlugins.js';
import { resolveDocLink } from './links.js';
import Callout from '../components/docs/Callout';

const Mermaid = lazy(() => import('./Mermaid.jsx'));

const REMARK_PLUGINS = [remarkGfm, remarkDirective, remarkAdmonitions, remarkHeadingIds];
const REHYPE_PLUGINS = [
  [
    rehypeHighlight,
    {
      // Only the languages the docs use: the full default set adds a lot to the bundle.
      languages: { bash, cpp, diff, dockerfile, ini, javascript, json, python, sql, xml, yaml },
      // `syntax` is how these docs mark a grammar template (not runnable); highlight it as SQL.
      aliases: { sql: ['syntax', 'mnemosql'] },
      plainText: ['result', 'output', 'text', 'mermaid'],
      ignoreMissing: true,
    },
  ],
];

function hastText(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(hastText).join('');
}

const ADMONITION_TYPES = { note: 'note', info: 'note', tip: 'tip', warning: 'warning', caution: 'warning', danger: 'warning' };

function CodeFence({ language, meta, text, children }) {
  const [copied, setCopied] = useState(false);
  const isResult = language === 'result' || language === 'output';
  const flags = (meta ?? '').split(/\s+/).filter(Boolean);
  const expectsError = flags.includes('error') || flags.some((f) => f.startsWith('error='));
  const label = isResult ? 'RESULT' : (language === 'syntax' ? 'SYNTAX' : (language || 'text').toUpperCase());

  const copy = () => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`my-6 rounded overflow-hidden border ${isResult ? 'border-outline-variant' : 'border-outline'}`}>
      <div className="flex justify-between items-center px-4 py-1.5 bg-surface-container-highest border-b border-outline-variant">
        <span className="text-label-caps font-label-caps text-on-surface-variant">
          {label}
          {expectsError && <span className="ml-3 text-secondary normal-case">returns an error</span>}
        </span>
        {!isResult && (
          <button type="button" onClick={copy} className="text-on-surface-variant hover:text-primary flex items-center gap-1 transition-colors">
            <span className="material-symbols-outlined text-sm">{copied ? 'check' : 'content_copy'}</span>
            <span className="text-label-caps font-label-caps">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>
      <pre className={`p-4 text-code-block font-code-block overflow-x-auto ${isResult ? 'bg-surface-container-low text-on-surface' : 'bg-[#1A1A1B] text-on-primary-container'}`}>
        {children}
      </pre>
    </div>
  );
}

export default function MarkdownView({ source, fromFile }) {
  const components = {
    h2: ({ node, ...props }) => <h2 {...props} className="font-headline-sm text-headline-sm text-on-surface mt-12 mb-4 scroll-mt-24 pb-2 border-b border-outline-variant" />,
    h3: ({ node, ...props }) => <h3 {...props} className="text-[20px] leading-7 font-bold text-on-surface mt-8 mb-3 scroll-mt-24" />,
    h4: ({ node, ...props }) => <h4 {...props} className="text-[16px] leading-6 font-bold text-on-surface mt-6 mb-2 scroll-mt-24" />,
    p: ({ node, ...props }) => <p {...props} className="font-body-md text-body-md text-on-surface-variant my-4" />,
    ul: ({ node, ...props }) => <ul {...props} className="list-disc pl-6 my-4 space-y-1.5 text-on-surface-variant" />,
    ol: ({ node, ...props }) => <ol {...props} className="list-decimal pl-6 my-4 space-y-1.5 text-on-surface-variant" />,
    li: ({ node, ...props }) => <li {...props} className="font-body-md text-body-md" />,
    strong: ({ node, ...props }) => <strong {...props} className="font-bold text-on-surface" />,
    hr: () => <hr className="my-8 border-outline-variant" />,
    blockquote: ({ node, ...props }) => <blockquote {...props} className="my-4 pl-4 border-l-4 border-outline-variant text-on-surface-variant" />,
    img: ({ node, ...props }) => <img {...props} loading="lazy" className="my-6 max-w-full rounded border border-outline-variant" />,
    table: ({ node, ...props }) => (
      <div className="my-6 overflow-x-auto border border-outline-variant rounded">
        <table {...props} className="w-full text-left text-sm border-collapse" />
      </div>
    ),
    thead: ({ node, ...props }) => <thead {...props} className="bg-surface-container-low" />,
    th: ({ node, ...props }) => <th {...props} className="px-4 py-2 font-label-caps text-label-caps text-on-surface border-b border-outline-variant whitespace-nowrap" />,
    td: ({ node, ...props }) => <td {...props} className="px-4 py-2 align-top text-on-surface-variant border-b border-outline-variant/60" />,
    a: ({ node, href = '', children, ...props }) => {
      const link = resolveDocLink(href, fromFile);
      const cls = 'text-primary underline decoration-primary/30 underline-offset-2 hover:decoration-primary';
      if (link.kind === 'external') return <a href={href} target="_blank" rel="noreferrer" className={cls} {...props}>{children}</a>;
      if (link.kind === 'anchor') return <a href={`#${link.anchor}`} className={cls} {...props}>{children}</a>;
      if (link.kind === 'doc') return <Link to={`${link.url}${link.anchor ? `#${link.anchor}` : ''}`} className={cls}>{children}</Link>;
      return <a href={href} className={cls} {...props}>{children}</a>;
    },
    code: ({ node, className, children, ...props }) => {
      const isBlock = /language-/.test(className ?? '') || String(children).includes('\n');
      if (isBlock) return <code className={className} {...props}>{children}</code>;
      return <code {...props} className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface font-code-block text-[13px]">{children}</code>;
    },
    pre: ({ node, children }) => {
      const codeElement = Children.toArray(children).find((child) => isValidElement(child));
      const hast = node.children?.[0];
      const language = (hast?.properties?.className ?? []).find((c) => String(c).startsWith('language-'))?.slice('language-'.length) ?? '';
      const text = hast ? hastText(hast).replace(/\n$/, '') : '';
      if (language === 'mermaid') {
        return (
          <Suspense fallback={<div className="my-6 text-on-surface-variant text-sm">Loading diagram…</div>}>
            <Mermaid chart={text} />
          </Suspense>
        );
      }
      return <CodeFence language={language} meta={hast?.data?.meta} text={text}>{codeElement}</CodeFence>;
    },
    div: ({ node, className, children, ...props }) => {
      const classes = Array.isArray(className) ? className : String(className ?? '').split(/\s+/);
      if (classes.includes('admonition')) {
        const type = props['data-type'];
        const title = props['data-title'];
        return <Callout type={ADMONITION_TYPES[type] ?? 'note'} title={title || (type === 'danger' ? 'Danger' : undefined)}>{children}</Callout>;
      }
      return <div className={className} {...props}>{children}</div>;
    },
  };

  return (
    <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS} components={components}>
      {source}
    </ReactMarkdown>
  );
}
