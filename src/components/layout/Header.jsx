import { useState } from 'react';

export default function Header() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="fixed top-0 right-0 left-sidebar-width w-[calc(100%-280px)] z-50 bg-surface/80 backdrop-blur-md border-b border-outline-variant h-16 flex justify-between items-center px-margin-desktop">
      <div className="flex items-center gap-8">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">search</span>
          <input 
            className="bg-surface-container-low border border-outline-variant rounded px-10 py-1.5 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-body-md" 
            placeholder="Search documentation..." 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <nav className="hidden md:flex gap-6">
          <a className="font-label-caps text-label-caps text-primary border-b-2 border-primary pb-1" href="/docs">Docs</a>
          <a className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors" href="/api">API</a>
          <a className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors" href="/implementation">Changelog</a>
          <a className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary transition-colors" href="/docs">Community</a>
        </nav>
      </div>
      <div className="flex items-center gap-4">
        <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary">dark_mode</span>
        <span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary">language</span>
        <button className="bg-primary-container text-on-primary border border-primary px-4 py-1.5 rounded font-label-caps text-label-caps active:opacity-70 transition-all">
          Download
        </button>
      </div>
    </header>
  );
}
