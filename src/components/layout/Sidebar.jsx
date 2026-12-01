import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import logo from '../../assets/coreoutlinelogo (1).png';
import { nav, containsPath } from '../../docs/manifest';

function NavNode({ node, depth, pathname, onNavigate }) {
  const isCategory = node.type === 'category';
  const active = node.path === pathname;
  const holdsActive = isCategory && containsPath(node, pathname);
  // A category is open when it holds the current page. Once the reader opens or closes one, that choice stays while
  // they move between pages, so a dropdown they opened does not snap shut when they follow one of its links.
  const [choice, setChoice] = useState(null);
  const open = choice ?? holdsActive;
  const setOpen = (next) => setChoice(typeof next === 'function' ? next(open) : next);

  const indent = { paddingLeft: `${8 + depth * 14}px` };
  const rowClass = `flex items-center gap-2 py-1.5 pr-2 text-sm transition-colors ${
    active ? 'text-primary font-bold border-l-2 border-primary bg-surface-container-low' : 'text-on-surface-variant hover:text-primary'
  }`;

  if (!isCategory) {
    return (
      <Link to={node.path} className={rowClass} style={indent} onClick={onNavigate}>
        <span className="truncate">{node.label}</span>
      </Link>
    );
  }

  return (
    <div>
      <div className={`${rowClass} ${depth === 0 ? 'font-semibold text-on-surface' : ''}`} style={indent}>
        <button
          type="button"
          aria-label={open ? `Collapse ${node.label}` : `Expand ${node.label}`}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="material-symbols-outlined text-[18px] shrink-0 hover:text-primary"
        >
          {open ? 'expand_more' : 'chevron_right'}
        </button>
        {node.path ? (
          <Link to={node.path} className="truncate flex-1" onClick={() => { setOpen(true); onNavigate?.(); }}>{node.label}</Link>
        ) : (
          <button type="button" className="truncate flex-1 text-left" onClick={() => setOpen((v) => !v)}>{node.label}</button>
        )}
      </div>
      {open && (
        <div>
          {node.children.map((child) => (
            <NavNode key={`${child.type}:${child.label}:${child.path ?? ''}`} node={child} depth={depth + 1} pathname={pathname} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ open = false, onClose }) {
  const { pathname } = useLocation();

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        className={`w-sidebar-width h-screen fixed left-0 top-0 border-r border-outline-variant flex flex-col p-base z-40 bg-surface transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <Link to="/" className="mb-6 px-2 pt-4 flex items-center gap-3 group" onClick={onClose}>
          <img src={logo} alt="Core&Outline" className="w-10 h-10 rounded-full shrink-0" />
          <div>
            <p className="font-headline-sm text-headline-sm font-bold text-primary group-hover:opacity-90 transition-opacity">
              Finding Mnemo
            </p>
            <p className="font-label-caps text-label-caps text-on-surface-variant opacity-60">...by Core&Outline</p>
          </div>
        </Link>

        <nav className="flex-1 flex flex-col overflow-y-auto pb-6" aria-label="Documentation">
          {nav.map((node) => (
            <NavNode key={`${node.type}:${node.label}:${node.path ?? ''}`} node={node} depth={0} pathname={pathname} onNavigate={onClose} />
          ))}
        </nav>
      </aside>
    </>
  );
}
