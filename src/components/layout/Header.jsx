import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { allSqlPages } from '../../content/sql/pages';

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return allSqlPages
      .filter(
        (page) =>
          page.title.toLowerCase().includes(q) ||
          page.description?.toLowerCase().includes(q) ||
          page.badge?.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery]);

  const handleSelect = (path) => {
    setSearchQuery('');
    setFocused(false);
    navigate(path);
  };

  return (
    <header className="fixed top-0 right-0 left-sidebar-width w-[calc(100%-280px)] z-50 bg-surface/80 backdrop-blur-md border-b border-outline-variant h-16 flex justify-between items-center px-margin-desktop">
      <div className="flex items-center gap-8">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            className="bg-surface-container-low border border-outline-variant rounded px-10 py-1.5 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body-md"
            placeholder="Search SQL docs..."
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results[0]) handleSelect(results[0].path);
            }}
          />
          {focused && results.length > 0 && (
            <div className="absolute top-full left-0 mt-1 w-80 bg-surface border border-outline-variant rounded-lg shadow-lg overflow-hidden z-50">
              {results.map((page) => (
                <button
                  key={page.slug}
                  type="button"
                  className="w-full text-left px-4 py-3 hover:bg-surface-container-low border-b border-outline-variant last:border-0"
                  onMouseDown={() => handleSelect(page.path)}
                >
                  <p className="text-sm font-semibold text-on-surface">{page.title}</p>
                  <p className="text-xs text-on-surface-variant truncate">{page.description}</p>
                </button>
              ))}
            </div>
          )}
        </div>
        <nav className="hidden md:flex gap-6">
          <Link className="font-label-caps text-label-caps text-primary border-b-2 border-primary pb-1" to="/sql-reference">
            SQL Docs
          </Link>
          <Link
            className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors"
            to="/docs"
          >
            Overview
          </Link>
          <Link
            className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors"
            to="/getting-started"
          >
            Setup
          </Link>
        </nav>
      </div>
      <Link
        to="/sql-reference/getting-started"
        className="bg-primary-container text-on-primary border border-primary px-4 py-1.5 rounded font-label-caps text-label-caps hover:opacity-90 transition-opacity"
      >
        SQL Quick Start
      </Link>
    </header>
  );
}
