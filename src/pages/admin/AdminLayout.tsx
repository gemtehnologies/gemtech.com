import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { Image, MessageSquare, Settings, LogOut, Menu, X, Sun, Moon, Users, Shield, LayoutDashboard, Mail, Bell } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useContent } from '../../context/ContentContext';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { content } = useContent();
  const [adminUser, setAdminUser] = useState<any>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const logo = content.logo;

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    const storedUser = localStorage.getItem('adminUser');
    if (storedUser) {
      try {
        setAdminUser(JSON.parse(storedUser));
      } catch (e) {
        console.log(e);
      }
    }
  }, [navigate]);

  useEffect(() => {
    const fetchMessages = () => {
      fetch('/api/messages')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            const count = data.filter((m: any) => !(m.status === 'Replied' || (m.replies && m.replies.length > 0))).length;
            setUnreadCount(count);
          }
        })
        .catch(console.error);
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 4000); // Poll every 4s for new inquiries
    return () => clearInterval(interval);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const userPermissions = adminUser?.permissions || ['projects', 'content', 'messages', 'admins', 'newsletter'];

  const allNavItems = [
    { name: 'Dashboard Overview', icon: LayoutDashboard, path: '/admin', perm: 'dashboard' },
    { name: 'Portfolio Projects', icon: Image, path: '/admin/projects', perm: 'projects' },
    { name: 'Edit Front-End (CMS)', icon: Settings, path: '/admin/settings', perm: 'content' },
    { name: 'Contact Messages', icon: MessageSquare, path: '/admin/messages', perm: 'messages' },
    { name: 'Newsletter Subscribers', icon: Mail, path: '/admin/newsletter', perm: 'newsletter' },
    { name: 'Manage Admins & Roles', icon: Users, path: '/admin/users', perm: 'admins' },
  ];

  const navItems = allNavItems.filter(item => item.perm === 'dashboard' || item.perm === 'newsletter' || userPermissions.includes(item.perm));

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-hidden transition-colors">
      {/* Desktop Sidebar */}
      <div className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col hidden md:flex shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-slate-800 justify-between">
          <div className="flex items-center gap-2.5">
            {logo?.url ? (
              <img src={logo.url} alt="Logo" className="h-8 max-w-[120px] object-contain" />
            ) : null}
            <span className="text-lg font-bold font-heading text-primary dark:text-blue-400 truncate">
              {content.seo?.companyName || "Natas & U"} CMS
            </span>
          </div>
        </div>
        
        {/* Logged Admin User Profile Card */}
        {adminUser && (
          <div className="mx-3 my-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-primary/10 dark:bg-blue-500/20 text-primary dark:text-blue-300 font-bold flex items-center justify-center shrink-0">
                {adminUser.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{adminUser.name || 'Admin User'}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{adminUser.email}</div>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 dark:bg-blue-950 text-primary dark:text-blue-300 border border-primary/20">
                <Shield size={10} />
                <span>{adminUser.role || 'Super Admin'}</span>
              </span>
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto py-2">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path === '/admin' && location.pathname === '/admin/');
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary/10 text-primary dark:bg-blue-500/20 dark:text-blue-300 font-bold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center">
                      <item.icon size={18} className="mr-3 shrink-0" />
                      <span>{item.name}</span>
                    </div>
                    {item.perm === 'messages' && unreadCount > 0 && (
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <button 
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <LogOut size={18} className="mr-3 shrink-0" />
            Logout
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full flex flex-col z-10 shadow-2xl">
            <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800">
              <span className="text-lg font-bold font-heading text-primary dark:text-blue-400 truncate">
                {content.seo?.companyName || "Natas & U"} CMS
              </span>
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mobile User Profile */}
            {adminUser && (
              <div className="mx-3 my-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{adminUser.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{adminUser.email}</div>
                <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 dark:bg-blue-950 text-primary dark:text-blue-300">
                  {adminUser.role || 'Super Admin'}
                </span>
              </div>
            )}

            <nav className="flex-1 overflow-y-auto py-2 px-3">
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.path || (item.path === '/admin' && location.pathname === '/admin/');
                  return (
                    <li key={item.name}>
                      <Link
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-primary/10 text-primary dark:bg-blue-500/20 dark:text-blue-300 font-bold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center">
                          <item.icon size={18} className="mr-3 shrink-0" />
                          <span>{item.name}</span>
                        </div>
                        {item.perm === 'messages' && unreadCount > 0 && (
                          <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                            {unreadCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>Theme Mode</span>
                <button
                  onClick={toggleTheme}
                  className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-300"
                >
                  {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                </button>
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
              >
                <LogOut size={18} className="mr-3 shrink-0" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 shrink-0 transition-colors">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              aria-label="Open Navigation Menu"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-base sm:text-xl font-bold text-slate-800 dark:text-white font-heading truncate">
              {allNavItems.find(item => item.path === location.pathname)?.name || 'Admin Panel'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/messages"
              className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>
              )}
            </Link>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {adminUser && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                <div className="w-8 h-8 bg-primary/20 dark:bg-blue-500/20 text-primary dark:text-blue-300 rounded-full flex items-center justify-center font-bold text-xs shrink-0">
                  {adminUser.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{adminUser.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{adminUser.role || 'Super Admin'}</div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


