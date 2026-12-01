import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="bg-surface text-on-surface font-body-md overflow-x-hidden">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Header onMenu={() => setMenuOpen(true)} />
      <main className="lg:ml-sidebar-width pt-16 min-h-screen flex flex-col">
        {children}
        <Footer />
      </main>
    </div>
  );
}
