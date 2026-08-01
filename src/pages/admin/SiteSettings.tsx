import { useToast } from '../../context/ToastContext';
import { useState, useEffect, useRef } from 'react';
import { useContent, ServiceItem, TestimonialItem, FAQItem, LogoContent } from '../../context/ContentContext';
import { Save, Loader2, CheckCircle, Plus, Trash2, Layout, Info, Wrench, BarChart2, MessageCircle, HelpCircle, PhoneCall, Globe, ExternalLink, Image as ImageIcon, Upload, RefreshCw, Eye, Award } from 'lucide-react';

export default function SiteSettings() {
  const { content, updateSection, loading } = useContent();
  const [activeTab, setActiveTab] = useState<'logo' | 'hero' | 'about' | 'services' | 'stats' | 'testimonials' | 'faqs' | 'contact' | 'seo'>('logo');
  const { showToast } = useToast();
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const aboutFileInputRef = useRef<HTMLInputElement>(null);
  const heroFileInputRef = useRef<HTMLInputElement>(null);

  // Local state forms
  const [logoForm, setLogoForm] = useState<LogoContent>(content.logo || { url: '', altText: "Natas & U POP Int'l Ltd", height: 40, displayMode: 'both' });
  const [heroForm, setHeroForm] = useState(content.hero);
  const [aboutForm, setAboutForm] = useState(content.about);
  const [contactForm, setContactForm] = useState(content.contact);
  const [statsForm, setStatsForm] = useState(content.stats);
  const [servicesList, setServicesList] = useState<ServiceItem[]>(content.services);
  const [testimonialsList, setTestimonialsList] = useState<TestimonialItem[]>(content.testimonials);
  const [faqsList, setFaqsList] = useState<FAQItem[]>(content.faqs);
  const [seoForm, setSeoForm] = useState(content.seo);

  // Synchronize when content loads
  useEffect(() => {
    if (content) {
      if (content.logo) setLogoForm(content.logo);
      setHeroForm(content.hero);
      setAboutForm(content.about);
      setContactForm(content.contact);
      setStatsForm(content.stats);
      setServicesList(content.services || []);
      setTestimonialsList(content.testimonials || []);
      setFaqsList(content.faqs || []);
      setSeoForm(content.seo);
    }
  }, [content]);

  const handleSaveSection = async (section: string, data: any) => {
    setSavingSection(section);
    const success = await updateSection(section, data);
    setSavingSection(null);
    if (success) {
      showToast(`${section.toUpperCase()} updated successfully!`, 'success');
      
    } else {
      showToast(`Failed to update ${section}`, 'success');
      
    }
  };

  const handleSaveBrandAndLogo = async () => {
    const successLogo = await updateSection('logo', logoForm);
    const successSeo = await updateSection('seo', seoForm);
    if (successLogo && successSeo) {
      showToast('Logo & Brand settings updated successfully!', 'success');
      
    } else {
      showToast('Failed to update brand settings', 'success');
      
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, SVG, WebP).');
      return;
    }

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Data = e.target?.result as string;
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name.split('.')[0],
            fileData: base64Data
          })
        });

        const data = await res.json();
        if (data.success && data.url) {
          const updatedLogo = { ...logoForm, url: data.url };
          setLogoForm(updatedLogo);
          await updateSection('logo', updatedLogo);
          showToast('Logo uploaded and saved successfully!', 'success');
          
        } else {
          alert('Upload failed: ' + (data.error || 'Unknown error'));
        }
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.log(err);
      alert('Failed to process image upload');
      setUploading(false);
    }
  };

  const handleAboutFileUpload = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target?.result as string;
      setAboutForm(prev => ({ ...prev, image: base64Data }));
    };
    reader.readAsDataURL(file);
  };

  const handleHeroFileUpload = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target?.result as string;
      setHeroForm(prev => ({ ...prev, bgImage: base64Data }));
    };
    reader.readAsDataURL(file);
  };

  // Helper to edit single array item
  const updateService = (index: number, key: keyof ServiceItem, val: string) => {
    const updated = [...servicesList];
    updated[index] = { ...updated[index], [key]: val };
    setServicesList(updated);
  };

  const addService = () => {
    setServicesList([...servicesList, { id: Date.now().toString(), title: 'New Service', description: 'Service description here...' }]);
  };

  const removeService = (index: number) => {
    setServicesList(servicesList.filter((_, i) => i !== index));
  };

  const updateTestimonial = (index: number, key: keyof TestimonialItem, val: string) => {
    const updated = [...testimonialsList];
    updated[index] = { ...updated[index], [key]: val };
    setTestimonialsList(updated);
  };

  const addTestimonial = () => {
    setTestimonialsList([
      ...testimonialsList,
      {
        id: Date.now().toString(),
        name: 'Client Name',
        location: 'City',
        review: 'Client review text here...',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces'
      }
    ]);
  };

  const removeTestimonial = (index: number) => {
    setTestimonialsList(testimonialsList.filter((_, i) => i !== index));
  };

  const updateFAQ = (index: number, key: keyof FAQItem, val: string) => {
    const updated = [...faqsList];
    updated[index] = { ...updated[index], [key]: val };
    setFaqsList(updated);
  };

  const addFAQ = () => {
    setFaqsList([
      ...faqsList,
      { id: Date.now().toString(), q: 'New Question?', a: 'Answer to question here...' }
    ]);
  };

  const removeFAQ = (index: number) => {
    setFaqsList(faqsList.filter((_, i) => i !== index));
  };

  const updateStat = (index: number, key: 'value' | 'label', val: string) => {
    const updated = [...statsForm];
    updated[index] = { ...updated[index], [key]: val };
    setStatsForm(updated);
  };

  if (loading) {
    return <div className="p-8 text-slate-600 dark:text-slate-400">Loading site configuration...</div>;
  }

  const tabs = [
    { id: 'logo', label: 'Logo & Brand Name', icon: ImageIcon },
    { id: 'hero', label: 'Hero Section', icon: Layout },
    { id: 'about', label: 'About Us', icon: Info },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'stats', label: 'Statistics', icon: BarChart2 },
    { id: 'testimonials', label: 'Testimonials', icon: MessageCircle },
    { id: 'faqs', label: 'FAQs', icon: HelpCircle },
    { id: 'contact', label: 'Contact Info', icon: PhoneCall },
    { id: 'seo', label: 'SEO & Meta', icon: Globe },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-slate-800 dark:text-white">Front-End Content Editor</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Customize text, images, services, and content displayed on your live website.</p>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium rounded-lg text-sm transition-colors"
        >
          <ExternalLink size={16} className="mr-2" /> Live Website Preview
        </a>
      </div>

      

      {/* Tabs Bar - Scrollable on mobile */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-2 flex overflow-x-auto space-x-1.5 scrollbar-thin">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-primary dark:bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon size={16} className="mr-2 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}

      {/* 0. LOGO & BRANDING TAB */}
      {activeTab === 'logo' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Brand Name & Website Logo</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Manage your official company name and upload your brand logo for headers, footers, and page titles.</p>
            </div>
            <button
              onClick={handleSaveBrandAndLogo}
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer"
            >
              <Save size={18} className="mr-2" /> Save Brand & Logo Settings
            </button>
          </div>

          {/* Company Name Input Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-bold text-slate-900 dark:text-white">
                Company / Brand Name
              </label>
              <span className="text-[11px] font-semibold px-2 py-0.5 bg-primary/10 text-primary dark:bg-blue-900/40 dark:text-blue-300 rounded-md">
                Main Website Title
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This name will be displayed in the website header, footer, mobile navigation, and page metadata.
            </p>
            <input
              type="text"
              value={seoForm?.companyName || ''}
              onChange={(e) => setSeoForm({ ...seoForm, companyName: e.target.value })}
              placeholder="e.g. Natas & U POP Int'l Ltd"
              className="w-full p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-bold text-base sm:text-lg shadow-sm focus:ring-2 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upload Area */}
            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-800 dark:text-white">
                Upload Logo File
              </label>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[220px] ${
                  uploading
                    ? 'border-primary/50 bg-primary/5 dark:bg-blue-950/30'
                    : 'border-slate-300 dark:border-slate-700 hover:border-primary dark:hover:border-blue-500 bg-slate-50 dark:bg-slate-800/50'
                }`}
              >
                {uploading ? (
                  <div className="flex flex-col items-center gap-3">
                    <RefreshCw size={36} className="text-primary dark:text-blue-400 animate-spin" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Uploading logo image...</span>
                  </div>
                ) : (
                  <>
                    <div className="w-14 h-14 rounded-full bg-primary/10 dark:bg-blue-500/20 text-primary dark:text-blue-400 flex items-center justify-center mb-3">
                      <Upload size={26} />
                    </div>
                    <span className="text-base font-bold text-slate-800 dark:text-white mb-1">
                      Click or drag & drop to upload logo
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                      Supports PNG, JPG, SVG, or WebP. Transparent backgrounds recommended.
                    </span>
                  </>
                )}
              </div>

              {/* Or Direct Image URL */}
              <div className="pt-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Or Paste Direct Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://example.com/logo.png"
                    value={logoForm.url || ''}
                    onChange={(e) => setLogoForm({ ...logoForm, url: e.target.value })}
                    className="flex-1 p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                  />
                  {logoForm.url && (
                    <button
                      type="button"
                      onClick={() => setLogoForm({ ...logoForm, url: '' })}
                      className="px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg border border-red-200 dark:border-red-800"
                      title="Clear Logo URL"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Logo Configuration & Controls */}
            <div className="space-y-5 bg-slate-50 dark:bg-slate-800/40 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Eye size={16} className="text-primary dark:text-blue-400" /> Logo Display Options
              </h4>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Display Mode</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setLogoForm({ ...logoForm, displayMode: 'both' })}
                    className={`p-2.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      logoForm.displayMode === 'both'
                        ? 'bg-primary dark:bg-blue-600 text-white border-primary dark:border-blue-600'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Logo + Name
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoForm({ ...logoForm, displayMode: 'logoOnly' })}
                    className={`p-2.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      logoForm.displayMode === 'logoOnly'
                        ? 'bg-primary dark:bg-blue-600 text-white border-primary dark:border-blue-600'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Logo Image Only
                  </button>
                  <button
                    type="button"
                    onClick={() => setLogoForm({ ...logoForm, displayMode: 'textOnly' })}
                    className={`p-2.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      logoForm.displayMode === 'textOnly'
                        ? 'bg-primary dark:bg-blue-600 text-white border-primary dark:border-blue-600'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Text Name Only
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Header Logo Height ({logoForm.height || 40}px)</label>
                </div>
                <input
                  type="range"
                  min={24}
                  max={90}
                  value={logoForm.height || 40}
                  onChange={(e) => setLogoForm({ ...logoForm, height: Number(e.target.value) })}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300">Brand Name Text Size ({logoForm.textSize || 22}px)</label>
                </div>
                <input
                  type="range"
                  min={14}
                  max={48}
                  value={logoForm.textSize || 22}
                  onChange={(e) => setLogoForm({ ...logoForm, textSize: Number(e.target.value) })}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Alt Text (Accessibility)</label>
                <input
                  type="text"
                  value={logoForm.altText || ''}
                  onChange={(e) => setLogoForm({ ...logoForm, altText: e.target.value })}
                  placeholder="Natas & U POP Int'l Ltd Logo"
                  className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
                />
              </div>

              {/* Live Preview Box */}
              <div className="pt-2">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Live Header Preview
                </span>
                <div className="space-y-2">
                  {/* Dark Bar Preview */}
                  <div className="p-4 bg-primary rounded-xl flex items-center justify-between border border-white/10">
                    <div className="flex items-center gap-3">
                      {logoForm.url && logoForm.displayMode !== 'textOnly' ? (
                        <img
                          src={logoForm.url}
                          alt={logoForm.altText || 'Logo Preview'}
                          style={{ height: `${logoForm.height || 40}px` }}
                          className="object-contain max-h-16"
                        />
                      ) : null}
                      {logoForm.displayMode !== 'logoOnly' && (
                        <span
                          style={{ fontSize: `${logoForm.textSize || 22}px` }}
                          className="font-bold font-heading text-white leading-tight"
                        >
                          {seoForm?.companyName || "Natas & U"}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-300 bg-white/10 px-2 py-1 rounded">Dark Header</span>
                  </div>

                  {/* Light Bar Preview */}
                  <div className="p-4 bg-white rounded-xl flex items-center justify-between border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3">
                      {logoForm.url && logoForm.displayMode !== 'textOnly' ? (
                        <img
                          src={logoForm.url}
                          alt={logoForm.altText || 'Logo Preview'}
                          style={{ height: `${logoForm.height || 40}px` }}
                          className="object-contain max-h-16"
                        />
                      ) : null}
                      {logoForm.displayMode !== 'logoOnly' && (
                        <span
                          style={{ fontSize: `${logoForm.textSize || 22}px` }}
                          className="font-bold font-heading text-primary leading-tight"
                        >
                          {seoForm?.companyName || "Natas & U"}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">Light Header</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. HERO TAB */}
      {activeTab === 'hero' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Hero Section Content</h3>
            <button
              onClick={() => handleSaveSection('hero', heroForm)}
              disabled={savingSection === 'hero'}
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'hero' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save Hero Section</>}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Badge Tagline</label>
              <input
                type="text"
                value={heroForm.badge || ''}
                onChange={e => setHeroForm({ ...heroForm, badge: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Main Heading</label>
              <input
                type="text"
                value={heroForm.heading || ''}
                onChange={e => setHeroForm({ ...heroForm, heading: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg text-base sm:text-lg font-bold bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subheading Paragraph</label>
              <textarea
                rows={3}
                value={heroForm.subheading || ''}
                onChange={e => setHeroForm({ ...heroForm, subheading: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Primary Button Text</label>
                <input
                  type="text"
                  value={heroForm.ctaQuote || ''}
                  onChange={e => setHeroForm({ ...heroForm, ctaQuote: e.target.value })}
                  className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Secondary Button Text</label>
                <input
                  type="text"
                  value={heroForm.ctaProjects || ''}
                  onChange={e => setHeroForm({ ...heroForm, ctaProjects: e.target.value })}
                  className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Hero Background Image (URL or Direct Upload)
              </label>
              
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={heroForm.bgImage || ''}
                  onChange={e => setHeroForm({ ...heroForm, bgImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                />
                
                <input
                  type="file"
                  ref={heroFileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={e => e.target.files?.[0] && handleHeroFileUpload(e.target.files[0])}
                />
                
                <button
                  type="button"
                  onClick={() => heroFileInputRef.current?.click()}
                  className="px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg flex items-center justify-center gap-2 text-sm transition-colors shrink-0 cursor-pointer"
                >
                  <Upload size={16} /> Upload Photo
                </button>
              </div>

              {/* Preset high quality interior ceiling background photos */}
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-2">Or select a high-resolution POP ceiling preset photo:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { title: "Modern LED Living Room", url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2000&auto=format&fit=crop" },
                    { title: "Luxury Minimalist Ceiling", url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2000&auto=format&fit=crop" },
                    { title: "Grand Architectural Interior", url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=2000&auto=format&fit=crop" },
                    { title: "Ambient Tray Ceiling", url: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=2000&auto=format&fit=crop" },
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setHeroForm({ ...heroForm, bgImage: preset.url })}
                      className={`group relative h-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        heroForm.bgImage === preset.url
                          ? 'border-primary dark:border-blue-500 ring-2 ring-primary/30'
                          : 'border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <img src={preset.url} alt={preset.title} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-0 bg-slate-900/40 flex items-end p-1">
                        <span className="text-[10px] text-white font-bold leading-tight truncate">{preset.title}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {heroForm.bgImage && (
                <div className="mt-4 space-y-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Hero Background Preview:</span>
                  <div className="w-full h-48 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950 relative">
                    <img src={heroForm.bgImage} alt="Hero Preview" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-50" />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent p-6 flex flex-col justify-center text-white">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-secondary bg-white/10 px-2 py-0.5 rounded w-max mb-2">{heroForm.badge}</span>
                      <h4 className="text-lg font-bold font-heading line-clamp-1">{heroForm.heading}</h4>
                      <p className="text-xs text-blue-100 line-clamp-1 mt-1">{heroForm.subheading}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. ABOUT TAB */}
      {activeTab === 'about' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">About Us Section</h3>
            <button
              onClick={() => handleSaveSection('about', aboutForm)}
              disabled={savingSection === 'about'}
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'about' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save About Section</>}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Section Heading</label>
              <input
                type="text"
                value={aboutForm.heading || ''}
                onChange={e => setAboutForm({ ...aboutForm, heading: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-base sm:text-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Paragraph 1</label>
              <textarea
                rows={3}
                value={aboutForm.text1 || ''}
                onChange={e => setAboutForm({ ...aboutForm, text1: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Paragraph 2</label>
              <textarea
                rows={3}
                value={aboutForm.text2 || ''}
                onChange={e => setAboutForm({ ...aboutForm, text2: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="space-y-4">
                <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award size={18} className="text-secondary" /> Client Satisfaction & Image Settings
                </h4>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Satisfaction Metric (e.g. 100%, 99.8%, 500+)</label>
                  <input
                    type="text"
                    value={aboutForm.satisfaction || ''}
                    onChange={e => setAboutForm({ ...aboutForm, satisfaction: e.target.value })}
                    placeholder="e.g. 100%"
                    className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Badge Description Label</label>
                  <input
                    type="text"
                    value={aboutForm.satisfactionLabel || ''}
                    onChange={e => setAboutForm({ ...aboutForm, satisfactionLabel: e.target.value })}
                    placeholder="e.g. Client Satisfaction"
                    className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-2 pt-1">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">About Image URL or Direct File Upload</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={aboutForm.image || ''}
                      onChange={e => setAboutForm({ ...aboutForm, image: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                    />
                    <input 
                      type="file" 
                      ref={aboutFileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={e => e.target.files?.[0] && handleAboutFileUpload(e.target.files[0])}
                    />
                    <button
                      type="button"
                      onClick={() => aboutFileInputRef.current?.click()}
                      className="px-4 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-lg flex items-center gap-1.5 text-sm transition-colors cursor-pointer shrink-0"
                    >
                      <Upload size={16} /> Upload Image
                    </button>
                  </div>
                </div>

                {/* Preset stock interior photo selector */}
                <div className="pt-2">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Or Select a Preset Craftsmanship Photo</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1200&auto=format&fit=crop",
                      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
                      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1200&auto=format&fit=crop",
                      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1200&auto=format&fit=crop"
                    ].map((presetUrl, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAboutForm({ ...aboutForm, image: presetUrl })}
                        className={`relative h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                          aboutForm.image === presetUrl ? 'border-secondary ring-2 ring-secondary/30 scale-95' : 'border-transparent hover:opacity-80'
                        }`}
                      >
                        <img src={presetUrl} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Card Preview */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Live Satisfaction Card Preview</label>
                <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-xl relative border border-slate-200 dark:border-slate-800 bg-slate-900 max-w-sm mx-auto">
                  <img 
                    src={aboutForm.image || "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1200&auto=format&fit=crop"} 
                    alt="Preview" 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
                    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur rounded-xl p-5 shadow-lg inline-block self-start border border-white/20 dark:border-slate-800">
                      <p className="text-primary dark:text-blue-400 font-bold text-xl">{aboutForm.satisfaction || "100%"}</p>
                      <p className="text-slate-600 dark:text-slate-300 text-xs font-semibold uppercase tracking-wider">{aboutForm.satisfactionLabel || "Client Satisfaction"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SERVICES TAB */}
      {activeTab === 'services' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Services Offered</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs">Add, edit, or remove services offered by Natas & U POP Int'l Ltd.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={addService}
                className="flex items-center justify-center px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium rounded-lg text-sm transition-colors cursor-pointer"
              >
                <Plus size={16} className="mr-2" /> Add Service
              </button>
              <button
              onClick={() => handleSaveSection('services', servicesList)}
              disabled={savingSection === 'services'}
              className="flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'services' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save Services</>}
            </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {servicesList.map((service, index) => (
              <div key={service.id || index} className="p-4 sm:p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 space-y-4 relative">
                <button
                  onClick={() => removeService(index)}
                  className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  title="Remove Service"
                >
                  <Trash2 size={16} />
                </button>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Service Title</label>
                  <input
                    type="text"
                    value={service.title}
                    onChange={e => updateService(index, 'title', e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-semibold text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Service Description</label>
                  <textarea
                    rows={3}
                    value={service.description}
                    onChange={e => updateService(index, 'description', e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. STATS TAB */}
      {activeTab === 'stats' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Counter Statistics</h3>
            <button
              onClick={() => handleSaveSection('stats', statsForm)}
              disabled={savingSection === 'stats'}
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'stats' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save Statistics</>}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {statsForm.map((stat, index) => (
              <div key={index} className="p-4 sm:p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-3">
                <span className="text-xs font-bold text-primary dark:text-blue-400">Counter #{index + 1}</span>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Number / Value</label>
                  <input
                    type="text"
                    value={stat.value}
                    onChange={e => updateStat(index, 'value', e.target.value)}
                    className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded font-bold text-lg text-primary dark:text-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Label Text</label>
                  <input
                    type="text"
                    value={stat.label}
                    onChange={e => updateStat(index, 'label', e.target.value)}
                    className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-sm text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TESTIMONIALS TAB */}
      {activeTab === 'testimonials' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Client Testimonials</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs">Manage reviews shown on your home page.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={addTestimonial}
                className="flex items-center justify-center px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium rounded-lg text-sm transition-colors cursor-pointer"
              >
                <Plus size={16} className="mr-2" /> Add Review
              </button>
              <button
              onClick={() => handleSaveSection('testimonials', testimonialsList)}
              disabled={savingSection === 'testimonials'}
              className="flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'testimonials' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save Testimonials</>}
            </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonialsList.map((test, index) => (
              <div key={test.id || index} className="p-4 sm:p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-4 relative">
                <button
                  onClick={() => removeTestimonial(index)}
                  className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 size={16} />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Client Name</label>
                    <input
                      type="text"
                      value={test.name}
                      onChange={e => updateTestimonial(index, 'name', e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-sm font-semibold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Location / State</label>
                    <input
                      type="text"
                      value={test.location}
                      onChange={e => updateTestimonial(index, 'location', e.target.value)}
                      className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-sm text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Review Text</label>
                  <textarea
                    rows={3}
                    value={test.review}
                    onChange={e => updateTestimonial(index, 'review', e.target.value)}
                    className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-sm text-slate-800 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Avatar Image URL</label>
                  <input
                    type="text"
                    value={test.image}
                    onChange={e => updateTestimonial(index, 'image', e.target.value)}
                    className="w-full p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-xs text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. FAQS TAB */}
      {activeTab === 'faqs' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Frequently Asked Questions</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs">Manage Q&A items on your website.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={addFAQ}
                className="flex items-center justify-center px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium rounded-lg text-sm transition-colors cursor-pointer"
              >
                <Plus size={16} className="mr-2" /> Add FAQ
              </button>
              <button
              onClick={() => handleSaveSection('faqs', faqsList)}
              disabled={savingSection === 'faqs'}
              className="flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'faqs' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save FAQs</>}
            </button>
            </div>
          </div>

          <div className="space-y-4">
            {faqsList.map((faq, index) => (
              <div key={faq.id || index} className="p-4 sm:p-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-3 relative">
                <button
                  onClick={() => removeFAQ(index)}
                  className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 size={16} />
                </button>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Question #{index + 1}</label>
                  <input
                    type="text"
                    value={faq.q}
                    onChange={e => updateFAQ(index, 'q', e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Answer</label>
                  <textarea
                    rows={2}
                    value={faq.a}
                    onChange={e => updateFAQ(index, 'a', e.target.value)}
                    className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. CONTACT TAB */}
      {activeTab === 'contact' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Contact Details</h3>
            <button
              onClick={() => handleSaveSection('contact', contactForm)}
              disabled={savingSection === 'contact'}
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'contact' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save Contact Details</>}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Office Address</label>
              <input
                type="text"
                value={contactForm.address || ''}
                onChange={e => setContactForm({ ...contactForm, address: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                value={contactForm.phone || ''}
                onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={contactForm.whatsapp || ''}
                onChange={e => setContactForm({ ...contactForm, whatsapp: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                value={contactForm.email || ''}
                onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Business Hours</label>
              <input
                type="text"
                value={contactForm.hours || ''}
                onChange={e => setContactForm({ ...contactForm, hours: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* 8. SEO TAB */}
      {activeTab === 'seo' && (
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 md:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 transition-colors">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">SEO & Brand Settings</h3>
            <button
              onClick={() => handleSaveSection('seo', seoForm)}
              disabled={savingSection === 'seo'}
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 bg-primary dark:bg-blue-600 text-white rounded-lg hover:bg-blue-900 dark:hover:bg-blue-700 font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSection === 'seo' ? <><Loader2 size={18} className="mr-2 animate-spin" /> Saving...</> : <><Save size={18} className="mr-2" /> Save SEO Settings</>}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Company Name</label>
              <input
                type="text"
                value={seoForm.companyName || ''}
                onChange={e => setSeoForm({ ...seoForm, companyName: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-base sm:text-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Meta Page Title</label>
              <input
                type="text"
                value={seoForm.metaTitle || ''}
                onChange={e => setSeoForm({ ...seoForm, metaTitle: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Meta Description</label>
              <textarea
                rows={3}
                value={seoForm.metaDescription || ''}
                onChange={e => setSeoForm({ ...seoForm, metaDescription: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">SEO Keywords (comma separated)</label>
              <input
                type="text"
                value={seoForm.keywords || ''}
                onChange={e => setSeoForm({ ...seoForm, keywords: e.target.value })}
                className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
