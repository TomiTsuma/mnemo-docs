import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full py-base mt-auto border-t border-outline-variant bg-surface-container-low font-body-md">
      <div className="flex flex-col md:flex-row justify-between items-center px-margin-desktop max-w-container-max mx-auto min-h-24 py-4 gap-4">
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 text-center md:text-left">
          <span className="font-label-caps text-label-caps text-on-surface">Mnemo</span>
          <span className="hidden md:inline text-outline">·</span>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Decision Support System by{' '}
            <span className="text-on-surface font-semibold">Core&Outline</span>
          </p>
          <span className="hidden md:inline text-outline">·</span>
          <p className="font-body-md text-body-md text-on-surface-variant opacity-70">
            © {new Date().getFullYear()} Core&Outline
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          <Link className="text-on-surface-variant hover:text-primary hover:underline transition-colors" to="/docs/sql-reference">
            SQL Reference
          </Link>
          <Link className="text-on-surface-variant hover:text-primary hover:underline transition-colors" to="/docs/getting-started">
            Getting Started
          </Link>
          <Link className="text-on-surface-variant hover:text-primary hover:underline transition-colors" to="/docs/security">
            Security
          </Link>
          <Link className="text-on-surface-variant hover:text-primary hover:underline transition-colors" to="/docs">
            Documentation
          </Link>
        </div>
      </div>
    </footer>
  );
}
