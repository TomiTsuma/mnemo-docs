import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { loadSource, pageFor } from './manifest';
import { MNEMOSYNE_VERSION } from './version';

// The renderer (react-markdown, highlight.js) is the heaviest part of the app; the landing page does not need it.
const MarkdownView = lazy(() => import('./MarkdownView'));

const DOC_TYPE_LABEL = {
  concept: 'Concept', guide: 'Guide', tutorial: 'Tutorial', reference: 'Reference', howto: 'How-to', overview: 'Overview',
};

function TableOfContents({ headings }) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const elements = headings.map((h) => document.getElementById(h.id)).filter(Boolean);
    if (elements.length === 0) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-80px 0px -70% 0px' },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;
  return (
    <nav aria-label="On this page" className="hidden xl:block w-60 shrink-0">
      <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
        <p className="font-label-caps text-label-caps text-outline mb-3">ON THIS PAGE</p>
        <ul className="space-y-1.5 border-l border-outline-variant">
          {headings.map((h) => (
            <li key={h.id} style={{ paddingLeft: `${12 + (h.level - 2) * 12}px` }}>
              <a
                href={`#${h.id}`}
                className={`block text-[13px] leading-5 transition-colors ${active === h.id ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-primary'}`}
              >
                {h.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function NotFound({ pathname }) {
  return (
    <div className="max-w-3xl mx-auto px-6 lg:px-margin-desktop py-16">
      <p className="font-label-caps text-label-caps text-outline mb-2">404</p>
      <h1 className="font-headline-md text-headline-md text-on-surface mb-4">This page does not exist</h1>
      <p className="font-body-md text-on-surface-variant mb-6">
        There is no documentation page at <code className="px-1.5 py-0.5 rounded bg-surface-container-high text-[13px]">{pathname}</code>.
        Use the search box (press <kbd className="px-1.5 border border-outline-variant rounded text-xs">/</kbd>) or start from the{' '}
        <Link className="text-primary underline" to="/docs">documentation home</Link>.
      </p>
    </div>
  );
}

export default function DocPage() {
  const { pathname, hash } = useLocation();
  const page = pageFor(pathname);
  const [state, setState] = useState({ file: null, source: null, error: '' });

  useEffect(() => {
    if (!page) return undefined;
    let cancelled = false;
    loadSource(page)
      .then((source) => { if (!cancelled) setState({ file: page.file, source, error: '' }); })
      .catch((error) => { if (!cancelled) setState({ file: page.file, source: null, error: String(error.message ?? error) }); });
    return () => { cancelled = true; };
  }, [page]);

  const ready = page && state.file === page.file;

  useEffect(() => {
    if (page) document.title = `${page.title} · Mnemosyne docs`;
  }, [page]);

  // Scroll to the anchor (or the top) once the body for this page is on screen.
  useEffect(() => {
    if (!ready || !state.source) return;
    const id = decodeURIComponent(hash.replace(/^#/, ''));
    const target = id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [ready, state.source, hash, pathname]);

  if (!page) return <NotFound pathname={pathname} />;

  const fromFile = page.file.replace('/content/docs/', '');
  return (
    <div className="px-6 lg:px-margin-desktop py-10 w-full max-w-container-max mx-auto flex gap-12">
      <article className="min-w-0 flex-1 max-w-[52rem]">
        {page.breadcrumbs.length > 1 && (
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-[13px] text-on-surface-variant">
            <Link to="/docs" className="hover:text-primary">Docs</Link>
            {page.breadcrumbs.slice(0, -1).map((crumb) => (
              <span key={crumb.label} className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                {crumb.path ? <Link to={crumb.path} className="hover:text-primary">{crumb.label}</Link> : <span>{crumb.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-3 mb-3">
          {page.docType && (
            <span className="font-label-caps text-label-caps text-primary border border-primary/30 bg-primary-fixed/40 px-2 py-0.5 rounded">
              {DOC_TYPE_LABEL[page.docType] ?? page.docType}
            </span>
          )}
        </div>
        <h1 className="font-headline-md text-headline-md lg:text-display-lg lg:text-[40px] lg:leading-[48px] text-on-surface mb-3">{page.title}</h1>
        {page.description && <p className="font-body-lg text-body-lg text-on-surface-variant mb-8">{page.description}</p>}

        {state.error && ready && <p className="text-error">Could not load this page: {state.error}</p>}
        {ready && state.source !== null && (
          <Suspense fallback={<p className="text-on-surface-variant">Loading…</p>}>
            <MarkdownView source={state.source} fromFile={fromFile} />
          </Suspense>
        )}
        {!ready && <p className="text-on-surface-variant">Loading…</p>}

        <div className="mt-16 pt-6 border-t border-outline-variant">
          <div className="grid grid-cols-2 gap-4">
            {page.prev ? (
              <Link to={page.prev.path} className="group border border-outline-variant rounded p-4 hover:border-primary transition-colors">
                <span className="font-label-caps text-label-caps text-outline">PREVIOUS</span>
                <span className="block font-semibold text-on-surface group-hover:text-primary">{page.prev.title}</span>
              </Link>
            ) : <span />}
            {page.next ? (
              <Link to={page.next.path} className="group border border-outline-variant rounded p-4 text-right hover:border-primary transition-colors">
                <span className="font-label-caps text-label-caps text-outline">NEXT</span>
                <span className="block font-semibold text-on-surface group-hover:text-primary">{page.next.title}</span>
              </Link>
            ) : <span />}
          </div>
          <p className="mt-6 text-[12px] text-outline">
            Examples on this page were run against Mnemosyne {MNEMOSYNE_VERSION}.
          </p>
        </div>
      </article>
      <TableOfContents headings={page.headings} />
    </div>
  );
}
