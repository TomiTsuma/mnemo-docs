import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MiniSearch from 'minisearch';

// Must match the options scripts/build-docs.mjs used to build the index.
const INDEX_OPTIONS = {
  fields: ['title', 'heading', 'text'],
  storeFields: ['title', 'heading', 'url', 'snippet'],
  searchOptions: { boost: { title: 3, heading: 2 }, prefix: true, fuzzy: 0.15 },
};

let indexPromise = null;
function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch('/search-index.json')
      .then((response) => {
        if (!response.ok) throw new Error(`search index: HTTP ${response.status}`);
        return response.text();
      })
      .then((text) => MiniSearch.loadJSON(text, INDEX_OPTIONS))
      .catch((error) => {
        indexPromise = null;
        throw error;
      });
  }
  return indexPromise;
}

export default function SearchBox() {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(null);
  const [failed, setFailed] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (event) => {
      const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
      if ((event.key === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !typing)) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const ensureIndex = () => {
    if (index || failed) return;
    loadIndex().then(setIndex).catch((error) => setFailed(String(error.message ?? error)));
  };

  const results = useMemo(() => {
    const q = query.trim();
    if (!index || q.length < 2) return [];
    const seen = new Set();
    const out = [];
    for (const hit of index.search(q)) {
      const key = hit.url;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(hit);
      if (out.length === 8) break;
    }
    return out;
  }, [index, query]);

  const go = (url) => {
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
    navigate(url);
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (event.key === 'Enter' && results[active]) go(results[active].url);
    else if (event.key === 'Escape') { setOpen(false); inputRef.current?.blur(); }
  };

  return (
    <div className="relative">
      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">search</span>
      <input
        ref={inputRef}
        type="search"
        value={query}
        placeholder="Search the docs   ( / )"
        className="bg-surface-container-low border border-outline-variant rounded px-10 py-1.5 text-sm w-64 lg:w-80 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
        onChange={(event) => { setQuery(event.target.value); setActive(0); setOpen(true); }}
        onFocus={() => { ensureIndex(); setOpen(true); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={onKeyDown}
      />
      {open && query.trim().length >= 2 && (
        <div className="absolute top-full left-0 mt-1 w-[28rem] max-w-[90vw] bg-surface border border-outline-variant rounded-lg shadow-lg overflow-hidden z-50">
          {failed && <p className="px-4 py-3 text-sm text-error">{failed}</p>}
          {!failed && !index && <p className="px-4 py-3 text-sm text-on-surface-variant">Loading the search index…</p>}
          {!failed && index && results.length === 0 && <p className="px-4 py-3 text-sm text-on-surface-variant">No results for “{query.trim()}”.</p>}
          {results.map((hit, i) => (
            <button
              key={hit.id}
              type="button"
              className={`w-full text-left px-4 py-3 border-b border-outline-variant last:border-0 ${i === active ? 'bg-surface-container-low' : 'hover:bg-surface-container-low'}`}
              onMouseDown={() => go(hit.url)}
              onMouseEnter={() => setActive(i)}
            >
              <p className="text-sm font-semibold text-on-surface">
                {hit.title}{hit.heading ? <span className="text-on-surface-variant font-normal"> › {hit.heading}</span> : null}
              </p>
              <p className="text-xs text-on-surface-variant line-clamp-2">{hit.snippet}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
