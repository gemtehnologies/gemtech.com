import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingQuoteButton from './FloatingQuoteButton';
import LiveChatWidget from './LiveChatWidget';
import ScrollToTop from './ScrollToTop';
import RecentOrdersPopup from './RecentOrdersPopup';

function ScrollToTopOnNavigate() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant' as ScrollBehavior,
    });
  }, [pathname]);

  return null;
}

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300 relative">
      <ScrollToTopOnNavigate />
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      <LiveChatWidget />
      <div className="fixed bottom-5 right-4 sm:right-5 z-[55] pointer-events-auto flex flex-col items-end">
        <ScrollToTop />
      </div>
      <FloatingQuoteButton />
      <RecentOrdersPopup />
    </div>
  );
}
