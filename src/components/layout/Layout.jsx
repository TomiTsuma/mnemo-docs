import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

export default function Layout({ children }) {
  return (
    <div className="bg-surface text-on-surface font-body-md overflow-x-hidden">
      <Sidebar />
      <Header />
      <main className="ml-sidebar-width pt-16 min-h-screen flex flex-col">
        {children}
        <Footer />
      </main>
    </div>
  );
}
