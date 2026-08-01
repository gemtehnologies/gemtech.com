import { useEffect, useState, type FormEvent } from 'react';
import { 
  Users, UserPlus, Shield, ShieldCheck, Key, Edit3, Trash2, 
  Search, CheckCircle2, ShieldAlert, X, Eye, EyeOff, UserCheck, UserX, RefreshCw 
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  status: 'Active' | 'Inactive';
  createdAt: string;
}

const PERMISSION_OPTIONS = [
  { id: 'projects', name: 'Portfolio Projects', desc: 'Add, edit, and delete POP ceiling showcase projects' },
  { id: 'content', name: 'CMS Website Content', desc: 'Edit front-end text, services, contact info, FAQs, and hero banners' },
  { id: 'messages', name: 'Contact Messages', desc: 'View, process, and delete client inquiries and quote requests' },
  { id: 'admins', name: 'Admin & Role Management', desc: 'Create new admins, assign roles, privileges, and reset passwords' },
];

const ROLE_PRESETS: Record<string, string[]> = {
  'Super Admin': ['projects', 'content', 'messages', 'admins'],
  'Content Editor': ['projects', 'content'],
  'Inquiry Manager': ['messages'],
  'Custom Role': []
};

export default function ManageUsers() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  
  // Password Reset Modal
  const [resetModalAdmin, setResetModalAdmin] = useState<AdminUser | null>(null);
  const [quickNewPassword, setQuickNewPassword] = useState('');
  const [quickConfirmPassword, setQuickConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Content Editor');
  const [permissions, setPermissions] = useState<string[]>(['projects', 'content']);
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');
  
  // Alert messages
  const [error, setError] = useState('');
  
  const [currentAdminUser, setCurrentAdminUser] = useState<any>(null);

  useEffect(() => {
    fetchAdmins();
    const storedUser = localStorage.getItem('adminUser');
    if (storedUser) {
      try {
        setCurrentAdminUser(JSON.parse(storedUser));
      } catch (e) {
        console.log(e);
      }
    }
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admins');
      if (res.ok) {
        const data = await res.json();
        setAdmins(data);
      }
    } catch (err) {
      setError('Failed to load admin accounts.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingAdmin(null);
    setName('');
    setEmail('');
    setPassword('');
    setRole('Content Editor');
    setPermissions(['projects', 'content']);
    setStatus('Active');
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (admin: AdminUser) => {
    setEditingAdmin(admin);
    setName(admin.name);
    setEmail(admin.email);
    setPassword('');
    setRole(admin.role);
    setPermissions(admin.permissions || []);
    setStatus(admin.status);
    setError('');
    setIsModalOpen(true);
  };

  const handleRoleChange = (selectedRole: string) => {
    setRole(selectedRole);
    if (selectedRole !== 'Custom Role') {
      setPermissions(ROLE_PRESETS[selectedRole] || []);
    }
  };

  const togglePermission = (permId: string) => {
    setPermissions(prev => {
      const exists = prev.includes(permId);
      const updated = exists ? prev.filter(p => p !== permId) : [...prev, permId];
      // Automatically update role label if matches a preset
      if (updated.length === 4) setRole('Super Admin');
      else if (updated.length === 2 && updated.includes('projects') && updated.includes('content')) setRole('Content Editor');
      else if (updated.length === 1 && updated.includes('messages')) setRole('Inquiry Manager');
      else setRole('Custom Role');
      return updated;
    });
  };

  const handleSubmitAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (permissions.length === 0) {
      setError('An admin must be assigned at least one privilege/permission.');
      return;
    }
    setSaving(true);

    const payload = {
      name,
      email,
      password: password ? password : undefined,
      role,
      permissions,
      status
    };

    try {
      const url = editingAdmin ? `/api/admins/${editingAdmin.id}` : '/api/admins';
      const method = editingAdmin ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        showToast(editingAdmin ? 'Admin account updated successfully!' : 'New admin user created!', 'success');
        setIsModalOpen(false);
        fetchAdmins();
        setTimeout(() => setSuccess(''), 4000);
      } else {
        setError(data.error || 'Operation failed.');
      }
    } catch (err) {
      setError('Network error saving admin user.');
    }
  };

  const handleToggleStatus = async (admin: AdminUser) => {
    const newStatus = admin.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`/api/admins/${admin.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        showToast(`Account status for ${admin.name} set to ${newStatus}.`, 'success');
        fetchAdmins();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('Failed to update status.');
    }
  };

  const handleDeleteAdmin = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete admin account "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admins/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        showToast(`Admin ${name} deleted successfully.`, 'success');
        fetchAdmins();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to delete admin.');
      }
    } catch (err) {
      setError('Network error deleting admin.');
    }
  };

  const handleResetPasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetModalAdmin) return;

    if (quickNewPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (quickNewPassword !== quickConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const res = await fetch(`/api/admins/${resetModalAdmin.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: quickNewPassword })
      });

      if (res.ok) {
        showToast(`Password for ${resetModalAdmin.name} updated successfully!`, 'success');
        setResetModalAdmin(null);
        setQuickNewPassword('');
        setQuickConfirmPassword('');
        setTimeout(() => setSuccess(''), 4000);
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to update password.');
      }
    } catch (err) {
      setError('Network error updating password.');
    }
  };

  // Filtered admins
  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = 
      admin.name.toLowerCase().includes(search.toLowerCase()) ||
      admin.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || admin.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalAdmins = admins.length;
  const superAdminsCount = admins.filter(a => a.role === 'Super Admin').length;
  const activeCount = admins.filter(a => a.status === 'Active').length;

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div>
          <div className="flex items-center gap-2 text-primary dark:text-blue-400 font-bold text-sm">
            <ShieldCheck size={18} />
            <span>Role-Based Access Control (RBAC)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading text-slate-900 dark:text-white mt-1">
            Admin Accounts & Privileges
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
            Create additional admin accounts, assign roles, customize granular permissions, and manage passwords.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 bg-primary dark:bg-blue-600 hover:bg-blue-900 dark:hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-md transition-all cursor-pointer shrink-0"
        >
          <UserPlus size={18} />
          <span>Add New Admin</span>
        </button>
      </div>

      {/* FEEDBACK ALERTS */}
      

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 rounded-xl text-sm font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATS SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Total Admins</span>
          <span className="text-2xl font-bold font-heading text-slate-900 dark:text-white mt-1 block">{totalAdmins}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Super Admins</span>
          <span className="text-2xl font-bold font-heading text-blue-600 dark:text-blue-400 mt-1 block">{superAdminsCount}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Active Users</span>
          <span className="text-2xl font-bold font-heading text-emerald-600 dark:text-emerald-400 mt-1 block">{activeCount}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Deactivated</span>
          <span className="text-2xl font-bold font-heading text-slate-400 mt-1 block">{totalAdmins - activeCount}</span>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">Filter Role:</span>
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="w-full md:w-auto px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="All">All Roles</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Content Editor">Content Editor</option>
            <option value="Inquiry Manager">Inquiry Manager</option>
            <option value="Custom Role">Custom Role</option>
          </select>
          
          <button
            onClick={fetchAdmins}
            className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors shrink-0"
            title="Refresh List"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* ADMINS TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">Loading admin accounts...</div>
        ) : filteredAdmins.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400">
            No admin users found matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Admin User</th>
                  <th className="py-3.5 px-6">Assigned Role</th>
                  <th className="py-3.5 px-6">Granted Privileges</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredAdmins.map((admin) => {
                  const isCurrentLoggedUser = currentAdminUser?.id === admin.id || currentAdminUser?.email === admin.email;
                  return (
                    <tr key={admin.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      {/* User Info */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-blue-500/20 text-primary dark:text-blue-400 font-bold flex items-center justify-center shrink-0">
                            {admin.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                              <span>{admin.name}</span>
                              {isCurrentLoggedUser && (
                                <span className="text-[10px] bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-bold">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">{admin.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                          admin.role === 'Super Admin' 
                            ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                            : admin.role === 'Content Editor'
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                            : admin.role === 'Inquiry Manager'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                        }`}>
                          <Shield size={13} />
                          <span>{admin.role}</span>
                        </span>
                      </td>

                      {/* Privileges */}
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {admin.permissions?.map((p) => {
                            const opt = PERMISSION_OPTIONS.find(o => o.id === p);
                            return (
                              <span 
                                key={p}
                                className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-xs font-mono font-medium border border-slate-200 dark:border-slate-700"
                                title={opt?.desc}
                              >
                                {opt ? opt.name.split(' ')[0] : p}
                              </span>
                            );
                          })}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6">
                        <button
                          onClick={() => handleToggleStatus(admin)}
                          disabled={admin.id === 'admin-1'}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer transition-opacity ${
                            admin.status === 'Active'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          } ${admin.id === 'admin-1' ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-80'}`}
                          title="Click to toggle account status"
                        >
                          <span className={`w-2 h-2 rounded-full ${admin.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                          <span>{admin.status}</span>
                        </button>
                      </td>

                      {/* Action buttons */}
                      <td className="py-4 px-6 text-right space-x-2">
                        {/* Edit Role/Privileges */}
                        <button
                          onClick={() => handleOpenEditModal(admin)}
                          className="p-2 text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                          title="Edit Admin & Privileges"
                        >
                          <Edit3 size={16} />
                        </button>

                        {/* Quick Reset Password */}
                        <button
                          onClick={() => {
                            setResetModalAdmin(admin);
                            setQuickNewPassword('');
                            setQuickConfirmPassword('');
                            setError('');
                          }}
                          className="p-2 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors cursor-pointer"
                          title="Reset Password for this Admin"
                        >
                          <Key size={16} />
                        </button>

                        {/* Delete Admin */}
                        <button
                          onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                          disabled={admin.id === 'admin-1'}
                          className={`p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer ${
                            admin.id === 'admin-1' ? 'opacity-30 cursor-not-allowed' : ''
                          }`}
                          title={admin.id === 'admin-1' ? 'Primary Super Admin cannot be deleted' : 'Delete Admin Account'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT ADMIN MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-xl w-full p-4 sm:p-8 my-4 sm:my-8 transition-colors flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 dark:bg-blue-500/20 text-primary dark:text-blue-400 rounded-full flex items-center justify-center shrink-0">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
                    {editingAdmin ? 'Edit Admin & Privileges' : 'Create New Admin User'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {editingAdmin ? `Updating role & credentials for ${editingAdmin.email}` : 'Set up account details and permissions'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitAdmin} className="flex flex-col flex-1 min-h-0">
              <div className="space-y-5 py-4 overflow-y-auto pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="e.g. John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                      placeholder="e.g. john@gemtech.com.ng"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    {editingAdmin ? 'Change Password (leave blank to keep current)' : 'Account Password'}
                  </label>
                  <input
                    type="password"
                    required={!editingAdmin}
                    minLength={6}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder={editingAdmin ? '•••••••• (unchanged)' : 'At least 6 characters'}
                  />
                </div>

                {/* ROLE PRESETS */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Assign Role Preset</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.keys(ROLE_PRESETS).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRoleChange(r)}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                          role === r
                            ? 'bg-primary dark:bg-blue-600 text-white border-primary shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* GRANULAR PRIVILEGES CHECKBOXES */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                    Granular Privileges & Permissions
                  </label>
                  <div className="space-y-2 border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-800/30">
                    {PERMISSION_OPTIONS.map((opt) => {
                      const isChecked = permissions.includes(opt.id);
                      return (
                        <label 
                          key={opt.id}
                          className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors cursor-pointer ${
                            isChecked ? 'bg-primary/5 dark:bg-blue-500/10 border border-primary/20' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => togglePermission(opt.id)}
                            className="mt-0.5 rounded text-primary focus:ring-primary h-4 w-4 shrink-0"
                          />
                          <div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white">{opt.name}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">{opt.desc}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* STATUS */}
                <div className="flex items-center justify-between pt-2 pb-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Account Access Status</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus('Active')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        status === 'Active' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus('Inactive')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        status === 'Inactive' ? 'bg-slate-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Deactivated
                    </button>
                  </div>
                </div>
              </div>

              {/* SUBMIT BUTTONS */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-primary dark:bg-blue-600 hover:bg-blue-900 dark:hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? <><Loader2 size={16} className="animate-spin" /> {editingAdmin ? 'Saving...' : 'Creating...'}</> : (editingAdmin ? 'Save Changes' : 'Create Admin')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK RESET PASSWORD MODAL */}
      {resetModalAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 transition-colors">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold">
                <Key size={20} />
                <h3 className="text-lg font-bold font-heading text-slate-900 dark:text-white">Reset Admin Password</h3>
              </div>
              <button 
                onClick={() => setResetModalAdmin(null)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
              Set a new password for <span className="font-bold text-slate-800 dark:text-slate-200">{resetModalAdmin.name}</span> ({resetModalAdmin.email}).
            </p>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={quickNewPassword}
                    onChange={e => setQuickNewPassword(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={quickConfirmPassword}
                  onChange={e => setQuickConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Re-enter password"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setResetModalAdmin(null)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? <><Loader2 size={14} className="animate-spin" /> Updating...</> : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
