import { useState, useEffect } from 'react';
import { Menu, X, Sparkles, Sun, Moon, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import { useContent } from '../context/ContentContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { content } = useContent();
  const location = useLocation();

  const logo = content.logo || { url: '', altText: "Natas & U POP Int'l Ltd", height: 40, displayMode: 'both' };
  const companyName = content.seo?.companyName || "Natas & U";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Portfolio', path: '/portfolio' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header className="fixed top-0 w-full z-50 mb-5">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-red-900 via-red-700 to-red-900 text-white text-xs font-semibold py-2 px-4 text-center flex justify-center items-center gap-2 shadow-inner border-b border-red-500/20">
        <Sparkles size={14} className="text-yellow-300 animate-pulse shrink-0" />
        <span>Planning a project? Get a <strong className="text-white">Free Instant POP Ceiling Quote</strong> within 24 hours!</span>
        <Link to="/contact" className="underline hover:text-yellow-300 ml-1 font-bold whitespace-nowrap">Request Quote →</Link>
      </div>

      <div 
        className={`w-full transition-all duration-300 bg-white dark:bg-slate-900/95 backdrop-blur-md shadow-sm border-b border-slate-200/80 dark:border-slate-800 ${
          isScrolled ? 'py-3' : 'py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <Link to="/" className="flex items-center gap-3 group">
                {logo.url && logo.displayMode !== 'textOnly' ? (
                  <img
                    src={logo.url}
                    alt={logo.altText || companyName}
                    style={{ height: `${logo.height || 40}px` }}
                    className="object-contain transition-transform group-hover:scale-105"
                  />
                ) : null}
                {logo.displayMode !== 'logoOnly' && (
                  <span
                    style={{ fontSize: logo.textSize ? `${logo.textSize}px` : undefined }}
                    className={`font-bold font-heading leading-tight ${logo.textSize ? '' : 'text-xl sm:text-2xl'} text-primary dark:text-white`}
                  >
                    {companyName}
                  </span>
                )}
              </Link>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <nav className="flex items-center space-x-7">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <Link 
                      key={link.name} 
                      to={link.path}
                      className={`text-sm font-medium transition-colors relative py-1 ${
                        isActive
                          ? 'text-secondary font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:text-secondary'
                      }`}
                    >
                      {link.name}
                      {isActive && (
                        <motion.div
                          layoutId="activeNavIndicator"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-secondary rounded-full"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </Link>
                  );
                })}
                <Link
                  to="/admin"
                  aria-label="Admin Dashboard"
                  title="Admin Dashboard"
                  className="p-2 rounded-full transition-all flex items-center justify-center cursor-pointer hover:scale-110 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-secondary dark:hover:text-blue-400"
                >
                  <User size={18} />
                </Link>
              </nav>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTheme();
                }}
                aria-label="Toggle Theme"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="p-2 rounded-full transition-all flex items-center justify-center cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-amber-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>

            <div className="md:hidden flex items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTheme();
                }}
                aria-label="Toggle Theme"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="p-2 rounded-full transition-colors flex items-center justify-center cursor-pointer bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-amber-300"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-slate-900 dark:text-white"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-slate-900 shadow-xl absolute top-full left-0 w-full overflow-hidden border-b dark:border-slate-800"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3 py-3 text-base font-medium rounded-md transition-colors ${
                      isActive
                        ? 'text-secondary font-bold bg-slate-50 dark:bg-slate-800'
                        : 'text-slate-700 dark:text-slate-200 hover:text-secondary hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-3 text-base font-medium text-slate-700 dark:text-slate-200 hover:text-secondary hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md"
                title="Admin Dashboard"
              >
                <User size={18} className="text-secondary" />
              </Link>
              <div className="pt-2 my-2 flex items-center justify-between px-3 py-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  Theme ({theme === 'dark' ? 'Dark' : 'Light'})
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleTheme();
                  }}
                  aria-label="Toggle Theme"
                  className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-amber-300 cursor-pointer"
                >
                  {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </button>
              </div>
              <div className="pt-2">
                <Link 
                  to="/contact" 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="block w-full text-center px-5 py-3 rounded-full bg-secondary text-white font-bold shadow-lg"
                >
                  Request a Free Quote Now
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
