import { useState, useEffect, useRef, type FormEvent } from 'react';
import { Plus, Trash2, Edit, Image as ImageIcon, MapPin, CheckCircle2, X, Upload, RefreshCw, AlertCircle, Search, Filter } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface Project {
  id: string;
  title: string;
  location: string;
  category: string;
  image: string;
  date: string;
  description: string;
}

export default function ManageProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isAdding, setIsAdding] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { showToast } = useToast();
  const [uploadingImage, setUploadingImage] = useState(false);

  const addFileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    category: 'Residential',
    image: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  const [editFormData, setEditFormData] = useState({
    title: '',
    location: '',
    category: 'Residential',
    image: '',
    date: '',
    description: ''
  });

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (err) {
      console.log('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMsg({ text, type });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Image upload helper
  const handleImageUpload = (file: File, isEditMode: boolean) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showFeedback('Please select a valid image file (PNG, JPG, WebP).', 'error');
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            fileData: base64Data
          })
        });

        if (res.ok) {
          const data = await res.json();
          const imageUrl = data.url || base64Data;
          if (isEditMode) {
            setEditFormData(prev => ({ ...prev, image: imageUrl }));
          } else {
            setFormData(prev => ({ ...prev, image: imageUrl }));
          }
          showFeedback('Image uploaded successfully!');
        } else {
          // fallback to base64 directly
          if (isEditMode) {
            setEditFormData(prev => ({ ...prev, image: base64Data }));
          } else {
            setFormData(prev => ({ ...prev, image: base64Data }));
          }
        }
      } catch (err) {
        if (isEditMode) {
          setEditFormData(prev => ({ ...prev, image: base64Data }));
        } else {
          setFormData(prev => ({ ...prev, image: base64Data }));
        }
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Delete project handler
  const confirmDelete = async (id: string) => {
    try {
      setDeletingId(id);
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showFeedback('Project deleted successfully!');
        setProjects(prev => prev.filter(p => p.id !== id));
      } else {
        showFeedback('Failed to delete project. Please try again.', 'error');
      }
    } catch (err) {
      showFeedback('Network error while deleting project.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // Add project handler
  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        showFeedback('Project added successfully!');
        setIsAdding(false);
        setFormData({
          title: '',
          location: '',
          category: 'Residential',
          image: '',
          date: new Date().toISOString().split('T')[0],
          description: ''
        });
        fetchProjects();
      } else {
        showFeedback('Failed to add project.', 'error');
      }
    } catch (err) {
      showFeedback('Error adding project.', 'error');
    }
  };

  // Start editing project
  const startEditing = (project: Project) => {
    setEditingProject(project);
    setEditFormData({
      title: project.title,
      location: project.location,
      category: project.category || 'Residential',
      image: project.image,
      date: project.date || new Date().toISOString().split('T')[0],
      description: project.description
    });
  };

  // Update project handler
  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (!editingProject) return;

    try {
      const res = await fetch(`/api/projects/${editingProject.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });

      if (res.ok) {
        showFeedback('Project updated successfully!');
        setEditingProject(null);
        fetchProjects();
      } else {
        showFeedback('Failed to update project.', 'error');
      }
    } catch (err) {
      showFeedback('Error updating project.', 'error');
    }
  };

  if (loading) return <div className="p-6 text-slate-600 dark:text-slate-400 font-medium">Loading portfolio projects...</div>;

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          project.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (project.description && project.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = categoryFilter === 'All' || project.category.toLowerCase() === categoryFilter.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header & Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-heading">
            Portfolio Projects
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, edit, and delete POP ceiling design projects displayed in your public website portfolio.
          </p>
        </div>
        <button 
          onClick={() => {
            setIsAdding(!isAdding);
            if (editingProject) setEditingProject(null);
          }}
          className="w-full sm:w-auto flex items-center justify-center px-4 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-900 dark:hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
        >
          {isAdding ? (
            <><X size={18} className="mr-2" /> Cancel</>
          ) : (
            <><Plus size={18} className="mr-2" /> Add New Project</>
          )}
        </button>
      </div>

      

      {/* Add Form */}
      {isAdding && (
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus size={18} className="text-secondary" /> Add New Portfolio Project
            </h3>
            <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Project Title</label>
                <input 
                  required 
                  value={formData.title} 
                  onChange={e => setFormData({...formData, title: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" 
                  placeholder="E.g. Luxury 3D POP Ceiling with Perimeter LED"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                <input 
                  required 
                  value={formData.location} 
                  onChange={e => setFormData({...formData, location: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" 
                  placeholder="E.g. Victoria Island, Lagos"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select 
                  value={formData.category} 
                  onChange={e => setFormData({...formData, category: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option>Residential</option>
                  <option>Commercial</option>
                  <option>Office</option>
                  <option>Hotel</option>
                  <option>Industrial</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                <input 
                  type="date"
                  value={formData.date} 
                  onChange={e => setFormData({...formData, date: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" 
                />
              </div>
            </div>

            {/* Image URL & File Upload */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Project Image (URL or Direct Upload)</label>
              <div className="flex gap-2">
                <input 
                  required 
                  value={formData.image} 
                  onChange={e => setFormData({...formData, image: e.target.value})} 
                  className="flex-1 p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm" 
                  placeholder="https://images.unsplash.com/..." 
                />
                <input 
                  type="file" 
                  ref={addFileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], false)}
                />
                <button
                  type="button"
                  onClick={() => addFileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg flex items-center gap-1.5 text-sm transition-colors shrink-0 cursor-pointer"
                >
                  {uploadingImage ? <RefreshCw size={16} className="animate-spin" /> : <Upload size={16} />} 
                  Upload Image
                </button>
              </div>

              {formData.image && (
                <div className="w-32 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 mt-2 bg-slate-100 dark:bg-slate-800">
                  <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Project Description</label>
              <textarea 
                required 
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})} 
                className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white" 
                rows={3}
                placeholder="Details about materials used, room dimensions, lighting integration..."
              ></textarea>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)} 
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={saving}
                className="px-5 py-2 bg-secondary text-white font-bold rounded-lg hover:bg-red-700 shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form Modal/Panel */}
      {editingProject && (
        <div className="bg-amber-50/50 dark:bg-slate-900 p-5 sm:p-6 rounded-2xl shadow-md border-2 border-amber-400 dark:border-amber-500/60 transition-colors">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-amber-200 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Editing Project</span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Edit size={18} className="text-amber-600 dark:text-amber-400" /> {editingProject.title}
              </h3>
            </div>
            <button 
              onClick={() => setEditingProject(null)} 
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg bg-white dark:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Project Title</label>
                <input 
                  required 
                  value={editFormData.title} 
                  onChange={e => setEditFormData({...editFormData, title: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium" 
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                <input 
                  required 
                  value={editFormData.location} 
                  onChange={e => setEditFormData({...editFormData, location: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium" 
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select 
                  value={editFormData.category} 
                  onChange={e => setEditFormData({...editFormData, category: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                >
                  <option>Residential</option>
                  <option>Commercial</option>
                  <option>Office</option>
                  <option>Hotel</option>
                  <option>Industrial</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                <input 
                  type="date"
                  value={editFormData.date} 
                  onChange={e => setEditFormData({...editFormData, date: e.target.value})} 
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium" 
                />
              </div>
            </div>

            {/* Image URL & File Upload for Edit */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Project Image (URL or Direct Upload)</label>
              <div className="flex gap-2">
                <input 
                  required 
                  value={editFormData.image} 
                  onChange={e => setEditFormData({...editFormData, image: e.target.value})} 
                  className="flex-1 p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm" 
                />
                <input 
                  type="file" 
                  ref={editFileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0], true)}
                />
                <button
                  type="button"
                  onClick={() => editFileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="px-4 py-2.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 font-semibold rounded-lg flex items-center gap-1.5 text-sm transition-colors shrink-0 cursor-pointer"
                >
                  {uploadingImage ? <RefreshCw size={16} className="animate-spin" /> : <Upload size={16} />} 
                  Upload New Photo
                </button>
              </div>

              {editFormData.image && (
                <div className="w-36 h-24 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 mt-2 bg-slate-100 dark:bg-slate-800 shadow-sm">
                  <img src={editFormData.image} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
              <textarea 
                required 
                value={editFormData.description} 
                onChange={e => setEditFormData({...editFormData, description: e.target.value})} 
                className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium" 
                rows={3}
              ></textarea>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-amber-200 dark:border-slate-800">
              <button 
                type="button" 
                onClick={() => setEditingProject(null)} 
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={saving}
                className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-md transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar & Category Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto flex-1">
          {/* Search Input */}
          <div className="relative w-full sm:w-80">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search portfolio by title, location..."
              className="w-full pl-9 pr-9 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                title="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Category Quick Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto text-xs overflow-x-auto">
            <Filter size={14} className="ml-2 text-slate-400 shrink-0" />
            {['All', 'Residential', 'Commercial', 'Office', 'Hotel'].map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold shrink-0 self-end sm:self-center">
          Showing {filteredProjects.length} of {projects.length} project{projects.length === 1 ? '' : 's'}
        </div>
      </div>

      {/* Mobile Cards View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {filteredProjects.map(project => (
          <div key={project.id} className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex gap-3 items-center">
              <div className="w-20 h-16 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                {project.image ? (
                  <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="m-auto text-slate-400 mt-4" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-slate-900 dark:text-white text-base truncate">{project.title}</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span className="flex items-center"><MapPin size={12} className="mr-0.5" />{project.location}</span>
                </div>
                <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 rounded text-xs font-semibold">
                  {project.category}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
              {project.description}
            </p>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-400 font-medium">{project.date}</span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => startEditing(project)} 
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer"
                >
                  <Edit size={14} /> Edit
                </button>
                <button 
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to delete "${project.title}"?`)) {
                      confirmDelete(project.id);
                    }
                  }} 
                  disabled={deletingId === project.id}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  {deletingId === project.id ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredProjects.length === 0 && (
          <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400 text-sm">
            {searchQuery || categoryFilter !== 'All' 
              ? `No portfolio projects found matching "${searchQuery || categoryFilter}".` 
              : 'No projects found. Click "Add New Project" above.'}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Image</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Project Title</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Category</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Location</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Date</th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProjects.map(project => (
                <tr key={project.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-4">
                    <div className="w-16 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700">
                      {project.image ? (
                        <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="m-auto text-slate-400 mt-3" />
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-bold text-slate-900 dark:text-white">
                    <div>{project.title}</div>
                    <div className="text-xs text-slate-400 font-normal line-clamp-1 max-w-xs">{project.description}</div>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 rounded-full text-xs font-semibold">
                      {project.category}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-600 dark:text-slate-300 font-medium">{project.location}</td>
                  <td className="p-4 text-xs text-slate-400">{project.date}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button 
                        onClick={() => startEditing(project)} 
                        className="p-2 text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 transition-colors rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                        title="Edit Project"
                      >
                        <Edit size={18} />
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete "${project.title}"?`)) {
                            confirmDelete(project.id);
                          }
                        }} 
                        disabled={deletingId === project.id}
                        className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                        title="Delete Project"
                      >
                        {deletingId === project.id ? (
                          <RefreshCw size={18} className="animate-spin text-red-600" />
                        ) : (
                          <Trash2 size={18} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
                    {searchQuery || categoryFilter !== 'All' 
                      ? `No portfolio projects found matching "${searchQuery || categoryFilter}".` 
                      : 'No projects found. Click "Add New Project" above to create one.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
