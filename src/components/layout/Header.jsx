import { Link, useLocation } from 'react-router-dom';
import SearchBox from '../../docs/SearchBox';

const links = [
  { to: '/docs/getting-started', label: 'Get started' },
  { to: '/docs/sql-reference', label: 'SQL reference' },
  { to: '/docs/interfaces/http-api', label: 'HTTP API' },
  { to: '/docs/reference', label: 'Reference' },
];

export default function Header({ onMenu }) {
  const { pathname } = useLocation();
  return (
    <header className="fixed top-0 right-0 left-0 lg:left-sidebar-width z-30 bg-surface/80 backdrop-blur-md border-b border-outline-variant h-16 flex justify-between items-center px-4 lg:px-8">
      <div className="flex items-center gap-4 lg:gap-8">
        <button type="button" aria-label="Open the menu" onClick={onMenu} className="lg:hidden material-symbols-outlined text-on-surface-variant">
          menu
        </button>
        <SearchBox />
        <nav className="hidden xl:flex gap-6">
          {links.map((link) => {
            const active = pathname === link.to || pathname.startsWith(`${link.to}/`);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`font-label-caps text-label-caps transition-colors ${
                  active ? 'text-primary border-b-2 border-primary pb-1' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <Link
        to="/docs/getting-started/quick-start"
        className="hidden sm:block bg-primary-container text-on-primary border border-primary px-4 py-1.5 rounded font-label-caps text-label-caps hover:opacity-90 transition-opacity"
      >
        Quick start
      </Link>
    </header>
  );
}
