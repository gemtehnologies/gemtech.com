import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, Image as ImageIcon, MessageSquare, Settings, Users, 
  ArrowRight, CheckCircle2, Building2, Mail, Plus, Phone, MapPin, 
  Shield, Activity, TrendingUp, Sparkles, FolderPlus, Clock, HelpCircle, Star
} from 'lucide-react';
import { useContent } from '../../context/ContentContext';

interface Project {
  id: string;
  title: string;
  location: string;
  category: string;
  image: string;
  date: string;
  description: string;
}

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string;
  projectType: string;
  location: string;
  message: string;
  date: string;
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

export default function Dashboard() {
  const { content } = useContent();
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [subscribersCount, setSubscribersCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('adminUser');
    if (storedUser) {
      try {
        setAdminUser(JSON.parse(storedUser));
      } catch (e) {
        console.log(e);
      }
    }

    // Fetch all summary metrics concurrently
    Promise.all([
      fetch('/api/projects').then(res => res.ok ? res.json() : []).catch(() => []),
      fetch('/api/messages').then(res => res.ok ? res.json() : []).catch(() => []),
      fetch('/api/admins').then(res => res.ok ? res.json() : []).catch(() => []),
      fetch('/api/newsletter/subscribers').then(res => res.ok ? res.json() : []).catch(() => [])
    ]).then(([projectsData, messagesData, adminsData, subsData]) => {
      setProjects(projectsData);
      setMessages(messagesData.sort((a: Message, b: Message) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setAdmins(adminsData);
      setSubscribersCount(Array.isArray(subsData) ? subsData.length : 0);
      setLoading(false);
    });
  }, []);

  // Compute category statistics
  const categoriesCount = projects.reduce((acc: Record<string, number>, p) => {
    const cat = p.category || 'Other';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const activeAdminsCount = admins.filter(a => a.status === 'Active').length;
  const servicesCount = content.services?.length || 0;
  const testimonialsCount = content.testimonials?.length || 0;
  const faqsCount = content.faqs?.length || 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-secondary/20 blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-blue-200 border border-white/10">
              <Sparkles size={14} className="text-yellow-400" />
              <span>Natas & U POP CMS Management Dashboard</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white">
              Welcome back, {adminUser?.name || 'Administrator'}! 👋
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Here is your central system overview for portfolio projects, client inquiries, team administrators, and front-end CMS content.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/admin/projects"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary hover:bg-red-700 text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all cursor-pointer"
            >
              <FolderPlus size={16} />
              <span>Add Project</span>
            </Link>
            <Link
              to="/admin/settings"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition-all cursor-pointer"
            >
              <Settings size={16} />
              <span>Edit CMS</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Top Summarized Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {/* Card 1: Projects */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Portfolio Projects
            </span>
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950 text-primary dark:text-blue-400 rounded-xl">
              <ImageIcon size={20} />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
              {loading ? '...' : projects.length}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <TrendingUp size={12} className="text-emerald-500" />
              <span>Live on website portfolio</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {Object.keys(categoriesCount).length} Categories
            </span>
            <Link to="/admin/projects" className="text-xs font-bold text-primary dark:text-blue-400 hover:underline flex items-center gap-0.5">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Card 2: Messages */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quote Inquiries
            </span>
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <MessageSquare size={20} />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
              {loading ? '...' : messages.length}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock size={12} className="text-emerald-500" />
              <span>Client requests submitted</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {messages.length > 0 ? `Latest: ${new Date(messages[0].date).toLocaleDateString()}` : 'No messages'}
            </span>
            <Link to="/admin/messages" className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5">
              View All <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Card 3: Admins */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Admin Users
            </span>
            <div className="p-2.5 bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-xl">
              <Users size={20} />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
              {loading ? '...' : admins.length}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Shield size={12} className="text-purple-500" />
              <span>{activeAdminsCount} Active account(s)</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Roles & Permissions
            </span>
            <Link to="/admin/users" className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-0.5">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Card 4: CMS Sections */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              CMS Modules
            </span>
            <div className="p-2.5 bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-xl">
              <Settings size={20} />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
              {servicesCount + testimonialsCount + faqsCount}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <CheckCircle2 size={12} className="text-amber-500" />
              <span>Services ({servicesCount}), FAQs ({faqsCount})</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Live Front-End
            </span>
            <Link to="/admin/settings" className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5">
              Edit Content <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Card 5: Newsletter Subscribers */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Newsletter List
            </span>
            <div className="p-2.5 bg-secondary/10 text-secondary rounded-xl">
              <Mail size={20} />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
              {loading ? '...' : subscribersCount}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <CheckCircle2 size={12} className="text-emerald-500" />
              <span>Prospective client emails</span>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Broadcast Ready
            </span>
            <Link to="/admin/newsletter" className="text-xs font-bold text-secondary hover:underline flex items-center gap-0.5">
              Manage & Send <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Inquiries & Projects Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Client Inquiries (2 columns) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4 transition-colors">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
                <MessageSquare size={18} className="text-primary dark:text-blue-400" />
                Recent Quote Inquiries
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Latest messages submitted via the contact form</p>
            </div>
            <Link
              to="/admin/messages"
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors"
            >
              View All ({messages.length})
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-sm text-slate-400">Loading inquiries...</div>
          ) : messages.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">No client inquiries received yet.</div>
          ) : (
            <div className="space-y-3">
              {messages.slice(0, 4).map(msg => (
                <div 
                  key={msg.id} 
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm truncate">{msg.name}</span>
                      <span className="px-2 py-0.5 bg-secondary/10 text-secondary rounded-full text-[10px] font-extrabold uppercase shrink-0">
                        {msg.projectType || 'General Inquiry'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      {msg.phone && (
                        <span className="flex items-center gap-1">
                          <Phone size={12} className="text-slate-400" /> {msg.phone}
                        </span>
                      )}
                      {msg.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={12} className="text-slate-400" /> {msg.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1 text-slate-400">
                        <Clock size={12} /> {new Date(msg.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-1 pt-0.5">
                      "{msg.message}"
                    </p>
                  </div>
                  <Link
                    to="/admin/messages"
                    className="shrink-0 text-xs font-bold text-primary dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    Details <ArrowRight size={12} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Portfolio Category Distribution & Quick Status (1 column) */}
        <div className="space-y-6">
          {/* Category Breakdown */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4 transition-colors">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
                <Building2 size={16} className="text-secondary" />
                Portfolio Categories
              </h3>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {projects.length} Total
              </span>
            </div>

            <div className="space-y-3">
              {Object.keys(categoriesCount).length === 0 ? (
                <div className="text-xs text-slate-400 py-2 text-center">No project categories found</div>
              ) : (
                Object.entries(categoriesCount).map(([catName, count]) => {
                  const numCount = Number(count);
                  const percentage = projects.length > 0 ? Math.round((numCount / projects.length) * 100) : 0;
                  return (
                    <div key={catName} className="space-y-1">
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">{catName}</span>
                        <span className="text-slate-500 dark:text-slate-400">{numCount} ({percentage}%)</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-secondary rounded-full" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-2">
              <Link
                to="/admin/projects"
                className="w-full py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus size={14} /> Add New Portfolio Project
              </Link>
            </div>
          </div>

          {/* Quick CMS Modules Overview */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4 transition-colors">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Activity size={16} className="text-emerald-500" />
              Website Status & Modules
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Building2 size={14} className="text-primary dark:text-blue-400" /> Services Offered
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{servicesCount} Items</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Star size={14} className="text-amber-500" /> Client Testimonials
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{testimonialsCount} Reviews</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <HelpCircle size={14} className="text-purple-500" /> FAQ Items
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{faqsCount} FAQs</span>
              </div>
            </div>

            <Link
              to="/"
              target="_blank"
              className="w-full py-2 bg-primary/10 hover:bg-primary/20 text-primary dark:bg-blue-500/20 dark:hover:bg-blue-500/30 dark:text-blue-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles size={14} /> Preview Live Website
            </Link>
          </div>
        </div>

      </div>

      {/* Recent Showcase Projects */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs p-6 space-y-4 transition-colors">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
              <ImageIcon size={18} className="text-secondary" />
              Latest Portfolio Additions
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Recently added POP ceiling projects visible to visitors</p>
          </div>
          <Link
            to="/admin/projects"
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors"
          >
            Manage All ({projects.length})
          </Link>
        </div>

        {loading ? (
          <div className="py-6 text-center text-sm text-slate-400">Loading portfolio projects...</div>
        ) : projects.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-400">No projects added yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.slice(0, 3).map(proj => (
              <div 
                key={proj.id} 
                className="group rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex flex-col justify-between transition-colors"
              >
                <div className="h-40 overflow-hidden relative bg-slate-200 dark:bg-slate-800">
                  <img 
                    src={proj.image} 
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-md">
                    {proj.category}
                  </div>
                </div>
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1">{proj.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                      <MapPin size={12} className="text-secondary shrink-0" />
                      <span className="truncate">{proj.location || 'Nigeria'}</span>
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{proj.date}</span>
                    <Link to="/admin/projects" className="font-bold text-primary dark:text-blue-400 hover:underline">
                      Edit Project
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
