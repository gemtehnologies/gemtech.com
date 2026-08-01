import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { 
  Mail, Send, Plus, Trash2, Search, CheckCircle2, AlertCircle, 
  Copy, RefreshCw, Users, FileText, Sparkles, Filter, Clock, X, Check, Eye,
  Paperclip, Link as LinkIcon, Image as ImageIcon, Video as VideoIcon, Film, ExternalLink
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface AttachmentItem {
  id: string;
  name: string;
  type: 'image' | 'gif' | 'video' | 'file';
  url: string;
  size?: string;
}

interface Subscriber {
  id: string;
  email: string;
  date: string;
  status: 'Active' | 'Unsubscribed' | string;
  source: string;
}

interface Campaign {
  id: string;
  subject: string;
  content: string;
  attachments?: AttachmentItem[];
  sentat: string;
  recipientcount: number;
  recipientemails: string[];
}

export default function ManageNewsletter() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Unsubscribed'>('All');
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<{ id?: string; email?: string; isBulk?: boolean } | null>(null);
  const [confirmDeleteCampaign, setConfirmDeleteCampaign] = useState<Campaign | null>(null);
  const [deletingInProgress, setDeletingInProgress] = useState(false);
  
  const { showToast } = useToast();

  // Manual Add Modal State
  const [isAdding, setIsAdding] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [addingSub, setAddingSub] = useState(false);

  // Send Email Composer Modal State
  const [isComposing, setIsComposing] = useState(false);
  const [composerSubject, setComposerSubject] = useState('');
  const [composerBody, setComposerBody] = useState('');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  
  // Link Insertion Modal State
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  const [targetRecipientMode, setTargetRecipientMode] = useState<'all' | 'selected'>('all');
  const [sendingNewsletter, setSendingNewsletter] = useState(false);
  const [previewModalCampaign, setPreviewModalCampaign] = useState<Campaign | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  const fetchSubscribersAndCampaigns = async () => {
    try {
      const [subsRes, campRes] = await Promise.all([
        fetch('/api/newsletter/subscribers'),
        fetch('/api/newsletter/campaigns')
      ]);

      if (subsRes.ok) {
        const data = await subsRes.json();
        setSubscribers(data);
      }
      if (campRes.ok) {
        const campData = await campRes.json();
        setCampaigns(campData);
      }
    } catch (err) {
      console.log('Failed to load newsletter data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribersAndCampaigns();
  }, []);

  const showFeedback = (text: string, type: 'success' | 'error' = 'success') => { showToast(text, type); };

  const filteredSubscribers = subscribers.filter(s => {
    const matchesSearch = s.email.toLowerCase().includes(search.toLowerCase()) || 
                          (s.source && s.source.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeSubscribers = subscribers.filter(s => s.status === 'Active');

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredSubscribers.map(s => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const openDeleteModalForOne = (id: string, email: string) => {
    setConfirmDeleteTarget({ id, email, isBulk: false });
  };

  const openDeleteModalForBulk = () => {
    if (selectedIds.length === 0) return;
    setConfirmDeleteTarget({ isBulk: true });
  };

  const handleExecuteDelete = async () => {
    if (!confirmDeleteTarget) return;

    setDeletingInProgress(true);

    try {
      if (confirmDeleteTarget.isBulk) {
        // Bulk delete selected
        const res = await fetch('/api/newsletter/subscribers/bulk-delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: selectedIds })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          showFeedback(data.message || 'Selected subscriber emails deleted successfully.');
          setSubscribers(prev => prev.filter(s => !selectedIds.includes(s.id)));
          setSelectedIds([]);
        } else {
          showFeedback(data.error || 'Failed to delete selected subscribers.', 'error');
        }
      } else if (confirmDeleteTarget.id) {
        // Single delete
        const id = confirmDeleteTarget.id;
        const res = await fetch(`/api/newsletter/subscribers/${id}`, { method: 'DELETE' });
        if (res.ok) {
          showFeedback(`Subscriber email "${confirmDeleteTarget.email}" deleted successfully.`);
          setSubscribers(prev => prev.filter(s => s.id !== id));
          setSelectedIds(prev => prev.filter(item => item !== id));
        } else {
          showFeedback('Failed to remove subscriber email.', 'error');
        }
      }
    } catch (err) {
      showFeedback('Network error while deleting subscriber email(s).', 'error');
    } finally {
      setDeletingInProgress(false);
      setConfirmDeleteTarget(null);
    }
  };

  
  const handleDeleteCampaign = async () => {
    if (!confirmDeleteCampaign) return;
    setDeletingInProgress(true);
    try {
      const res = await fetch(`/api/newsletter/campaigns/${confirmDeleteCampaign.id}`, { method: 'DELETE' });
      if (res.ok) {
        showFeedback('Newsletter campaign deleted successfully.');
        setCampaigns(prev => prev.filter(c => c.id !== confirmDeleteCampaign.id));
      } else {
        showFeedback('Failed to delete newsletter campaign.', 'error');
      }
    } catch (err) {
      showFeedback('Network error while deleting campaign.', 'error');
    } finally {
      setDeletingInProgress(false);
      setConfirmDeleteCampaign(null);
    }
  };

  const handleAddSubscriber = async (e: FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newEmail.includes('@')) {
      showFeedback('Please enter a valid email address.', 'error');
      return;
    }

    setAddingSub(true);
    try {
      const res = await fetch('/api/newsletter/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail, source: 'Admin Manual Entry' })
      });
      
      const data = await res.json();
      if (res.ok) {
        showFeedback('Subscriber email added successfully!');
        setNewEmail('');
        setIsAdding(false);
        fetchSubscribersAndCampaigns();
      } else {
        showFeedback(data.error || 'Failed to add subscriber.', 'error');
      }
    } catch (err) {
      showFeedback('Network error.', 'error');
    } finally {
      setAddingSub(false);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        let fileType: AttachmentItem['type'] = 'file';
        if (file.type.startsWith('video')) {
          fileType = 'video';
        } else if (file.type.includes('gif') || file.name.toLowerCase().endsWith('.gif')) {
          fileType = 'gif';
        } else if (file.type.startsWith('image')) {
          fileType = 'image';
        }

        const sizeFormatted = file.size > 1024 * 1024 
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`;

        const newAttachment: AttachmentItem = {
          id: 'att-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
          name: file.name,
          type: fileType,
          url: dataUrl,
          size: sizeFormatted
        };

        setAttachments(prev => [...prev, newAttachment]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleInsertLink = (e: FormEvent) => {
    e.preventDefault();
    if (!linkUrl.trim()) return;

    const formattedUrl = linkUrl.startsWith('http://') || linkUrl.startsWith('https://') 
      ? linkUrl.trim() 
      : `https://${linkUrl.trim()}`;
      
    const textToInsert = linkText.trim() 
      ? `${linkText.trim()} (${formattedUrl})` 
      : formattedUrl;

    setComposerBody(prev => prev ? `${prev}\n\n🔗 ${textToInsert}` : `🔗 ${textToInsert}`);
    setLinkText('');
    setLinkUrl('');
    setShowLinkModal(false);
  };

  const insertQuickLink = (title: string, url: string) => {
    const textToInsert = `${title}: ${url}`;
    setComposerBody(prev => prev ? `${prev}\n\n🔗 ${textToInsert}` : `🔗 ${textToInsert}`);
  };

  const renderBodyTextWithLinks = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, index) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noreferrer"
            className="text-secondary dark:text-blue-400 underline font-semibold hover:opacity-80 inline-flex items-center gap-0.5 break-all"
          >
            {part} <ExternalLink size={12} className="inline ml-0.5" />
          </a>
        );
      }
      return part;
    });
  };

  const handleCopyEmails = () => {
    const targetSubs = selectedIds.length > 0 
      ? subscribers.filter(s => selectedIds.includes(s.id))
      : filteredSubscribers;

    const emailsList = targetSubs.map(s => s.email).join(', ');
    navigator.clipboard.writeText(emailsList);
    setCopiedSuccess(true);
    setTimeout(() => setCopiedSuccess(false), 3000);
  };

  const applyTemplate = (type: 'catalog' | 'promo' | 'tips') => {
    if (type === 'catalog') {
      setComposerSubject('✨ Discover Our Newest POP Ceiling Designs & Interiors');
      setComposerBody(
        `Hello valued client,\n\nWe are excited to share our latest 2026 POP Ceiling Design Collection! Explore modern perimeter LED tray ceilings, bespoke wall paneling, and luxury decorative plaster concepts for your next building or renovation project.\n\n🔗 View Online Portfolio: ${window.location.origin}/portfolio\n\nContact us today to request a free site inspection!\n\nBest Regards,\nNatas & U POP Int'l Ltd.`
      );
    } else if (type === 'promo') {
      setComposerSubject('🎉 Exclusive Seasonal Discount on POP Ceiling Installation');
      setComposerBody(
        `Dear Subscriber,\n\nFor a limited time, Natas & U POP Int'l Ltd is offering a 10% discount on all residential and commercial POP ceiling installations across Nigeria.\n\n🔗 Book Inspection & Claim Discount: ${window.location.origin}/contact\n\nReply to this email or chat with our team on WhatsApp to claim your special discount.\n\nWarm regards,\nManagement Team`
      );
    } else if (type === 'tips') {
      setComposerSubject('💡 Top 5 Tips for Choosing the Perfect POP Ceiling Lighting');
      setComposerBody(
        `Hello,\n\nLighting plays a vital role in elevating your POP ceiling design. Here are our top tips:\n1. Combine ambient strip LEDs with warm spotlighting.\n2. Ensure proper ceiling height clearance before installing intricate drop designs.\n3. Use damp-proof plaster boards for bathroom & kitchen areas.\n\n🔗 Learn More About Our Services: ${window.location.origin}/services\n\nNeed expert guidance? Contact Natas & U POP Int'l Ltd today!`
      );
    }
  };

  const handleSendNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    if (!composerSubject.trim() || !composerBody.trim()) {
      showFeedback('Please fill in both the subject line and email body.', 'error');
      return;
    }

    const recipientIds = targetRecipientMode === 'selected' ? selectedIds : undefined;
    
    if (targetRecipientMode === 'selected' && selectedIds.length === 0) {
      showFeedback('Please select at least one subscriber from the table.', 'error');
      return;
    }

    setSendingNewsletter(true);
    try {
      const res = await fetch('/api/newsletter/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: composerSubject,
          content: composerBody,
          recipientIds,
          attachments
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (data.warning) {
          showFeedback(`Campaign recorded, but email delivery failed: ${data.warning}`, 'error');
        } else {
          showFeedback(data.message || 'Newsletter broadcast dispatched successfully.');
        }
        setIsComposing(false);
        setComposerSubject('');
        setComposerBody('');
        setAttachments([]);
        fetchSubscribersAndCampaigns();
      } else {
        showFeedback(data.error || 'Failed to dispatch newsletter broadcast.', 'error');
      }
    } catch (err) {
      showFeedback('Error sending newsletter broadcast.', 'error');
    } finally {
      setSendingNewsletter(false);
    }
  };

  if (loading) return <div className="p-6 text-slate-500 font-medium">Loading newsletter subscribers...</div>;

  return (
    <div className="space-y-6">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            <Mail className="text-primary dark:text-blue-400" /> Newsletter Subscribers & Campaigns
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Access client newsletter emails, manage subscriptions, and send broadcast updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsAdding(true)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Plus size={16} className="mr-1.5" /> Add Email
          </button>
          
          <button
            onClick={() => {
              setIsComposing(true);
              if (selectedIds.length > 0) setTargetRecipientMode('selected');
            }}
            className="flex-1 sm:flex-none inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-secondary hover:bg-red-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            <Send size={16} className="mr-2" /> Send Newsletter
          </button>
        </div>
      </div>

      

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Subscribers</span>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{subscribers.length}</div>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950 text-primary dark:text-blue-400 rounded-xl">
            <Users size={22} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Recipients</span>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{activeSubscribers.length}</div>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Campaigns Sent</span>
            <div className="text-2xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{campaigns.length}</div>
          </div>
          <div className="p-3 bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 rounded-xl">
            <Send size={22} />
          </div>
        </div>
      </div>

      {/* Add Subscriber Modal */}
      {isAdding && (
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md">
          <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus size={18} className="text-secondary" /> Manually Add Newsletter Subscriber
            </h3>
            <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleAddSubscriber} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={newEmail}
              onChange={e => setNewEmail(e.target.value)}
              placeholder="Enter prospective email address..."
              className="flex-1 p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
            />
            <button
              type="submit"
              disabled={addingSub}
              className="px-5 py-2.5 bg-primary dark:bg-blue-600 hover:bg-blue-900 text-white font-bold rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-50 shrink-0 flex items-center justify-center gap-2"
            >
              {addingSub ? <><Loader2 size={16} className="animate-spin" /> Adding...</> : 'Save Email'}
            </button>
          </form>
        </div>
      )}

      {/* Filter & Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search subscribers..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
            />
          </div>

          {/* Filter */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto text-xs">
            <Filter size={14} className="ml-2 text-slate-400" />
            {(['All', 'Active', 'Unsubscribed'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab 
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs' 
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {selectedIds.length > 0 && (
            <button
              onClick={openDeleteModalForBulk}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              title="Delete all selected subscriber emails"
            >
              <Trash2 size={14} className="text-rose-600 dark:text-rose-400" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}

          <button
            onClick={handleCopyEmails}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            title="Copy selected or all email addresses to clipboard"
          >
            {copiedSuccess ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            <span>{copiedSuccess ? 'Copied!' : selectedIds.length > 0 ? `Copy Selected (${selectedIds.length})` : 'Copy All Emails'}</span>
          </button>

          <button
            onClick={fetchSubscribersAndCampaigns}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
            title="Refresh list"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Subscriber List Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    checked={filteredSubscribers.length > 0 && selectedIds.length === filteredSubscribers.length}
                    onChange={e => handleSelectAll(e.target.checked)}
                    className="rounded border-slate-300 dark:border-slate-700 text-secondary focus:ring-secondary"
                  />
                </th>
                <th className="p-4">Email Address</th>
                <th className="p-4">Subscribed Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Source</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredSubscribers.map(sub => (
                <tr 
                  key={sub.id} 
                  className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                    selectedIds.includes(sub.id) ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                  }`}
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(sub.id)}
                      onChange={() => handleSelectOne(sub.id)}
                      className="rounded border-slate-300 dark:border-slate-700 text-secondary focus:ring-secondary"
                    />
                  </td>
                  <td className="p-4 font-bold text-slate-900 dark:text-white">
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-slate-400" />
                      <span>{sub.email}</span>
                    </div>
                  </td>
                  <td className="p-4 text-xs text-slate-500 dark:text-slate-400">
                    {new Date(sub.date).toLocaleDateString()} {new Date(sub.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      sub.status === 'Active' 
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-slate-600 dark:text-slate-300">
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-medium">
                      {sub.source || 'Website'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setIsComposing(true);
                          setSelectedIds([sub.id]);
                          setTargetRecipientMode('selected');
                        }}
                        className="p-1.5 text-primary hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/40"
                        title="Send email to this subscriber"
                      >
                        <Send size={16} />
                      </button>

                      <button
                        onClick={() => openDeleteModalForOne(sub.id, sub.email)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        title="Delete subscriber email"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredSubscribers.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400 text-sm">
                    No subscriber email addresses found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Campaign Broadcast History */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
        <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
              <Clock size={18} className="text-purple-600 dark:text-purple-400" /> Newsletter Broadcast History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Past newsletter emails sent to prospective clients and subscribers</p>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {campaigns.length} Sent
          </span>
        </div>

        {campaigns.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No newsletters have been broadcasted yet. Click "Send Newsletter" above to create your first update.
          </div>
        ) : (
          <div className="space-y-3">
            {campaigns.map(camp => (
              <div 
                key={camp.id} 
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm truncate">{camp.subject}</span>
                    <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300 rounded-full text-[10px] font-bold shrink-0">
                      {camp.recipientcount} Recipient(s)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 break-words break-all">
                    "{camp.content}"
                  </p>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock size={11} /> Sent on {new Date(camp.sentat).toLocaleDateString()} at {new Date(camp.sentat).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="shrink-0 flex flex-col sm:flex-row items-center gap-2">
                  <button
                    onClick={() => setPreviewModalCampaign(camp)}
                    className="w-full sm:w-auto px-3 py-1.5 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-600 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye size={14} /> View Email
                  </button>
                  <button
                    onClick={() => setConfirmDeleteCampaign(camp)}
                    className="w-full sm:w-auto px-3 py-1.5 bg-white dark:bg-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-600 hover:border-rose-200 dark:hover:border-rose-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compose Newsletter Modal */}
      {isComposing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center gap-2">
                <Send className="text-secondary" size={20} />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading">
                  Compose & Send Newsletter
                </h3>
              </div>
              <button 
                onClick={() => setIsComposing(false)} 
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSendNewsletter} className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Recipient Target Selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Target Recipients
                </label>
                <div className="flex gap-4 text-xs font-semibold">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="recipientTarget"
                      checked={targetRecipientMode === 'all'}
                      onChange={() => setTargetRecipientMode('all')}
                      className="text-secondary focus:ring-secondary"
                    />
                    <span>All Active Subscribers ({activeSubscribers.length})</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="recipientTarget"
                      checked={targetRecipientMode === 'selected'}
                      onChange={() => setTargetRecipientMode('selected')}
                      className="text-secondary focus:ring-secondary"
                    />
                    <span>Selected Emails Only ({selectedIds.length})</span>
                  </label>
                </div>
              </div>

              {/* Quick Preset Templates */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Sparkles size={14} className="text-amber-500" /> Quick Email Presets
                </label>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => applyTemplate('catalog')}
                    className="px-2.5 py-1.5 bg-blue-50 dark:bg-blue-950/60 text-primary dark:text-blue-300 rounded-lg font-bold hover:bg-blue-100 cursor-pointer"
                  >
                    ✨ New Catalog Launch
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('promo')}
                    className="px-2.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-lg font-bold hover:bg-emerald-100 cursor-pointer"
                  >
                    🎉 10% Seasonal Discount
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('tips')}
                    className="px-2.5 py-1.5 bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded-lg font-bold hover:bg-purple-100 cursor-pointer"
                  >
                    💡 POP Lighting Tips
                  </button>
                </div>
              </div>

              {/* Subject Line */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email Subject Line *
                </label>
                <input
                  type="text"
                  required
                  value={composerSubject}
                  onChange={e => setComposerSubject(e.target.value)}
                  placeholder="E.g. Explore Natas & U POP Int'l Latest 2026 Ceiling Designs"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium text-xs"
                />
              </div>

              {/* Email Body Text & Toolbar */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Newsletter Content *
                  </label>

                  {/* Attachment & Hyperlink Action Buttons */}
                  <div className="flex items-center gap-2">
                    <input
                      id="newsletter-attachment-file-input"
                      type="file"
                      multiple
                      accept="image/*,video/*,.gif"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    <label
                      htmlFor="newsletter-attachment-file-input"
                      className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                      title="Attach Image, GIF or Video files"
                    >
                      <Paperclip size={14} className="text-amber-600 dark:text-amber-400" />
                      <span>Attach Media (Images, GIFs, Videos)</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowLinkModal(true)}
                      className="flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                      title="Insert Hyperlink"
                    >
                      <LinkIcon size={14} className="text-blue-600 dark:text-blue-400" />
                      <span>Insert Link</span>
                    </button>
                  </div>
                </div>

                {/* Quick Insert Links Bar */}
                <div className="mb-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-200/80 dark:border-slate-800">
                  <span className="font-bold text-slate-700 dark:text-slate-300">Quick Links:</span>
                  <button
                    type="button"
                    onClick={() => insertQuickLink("View Project Portfolio", `${window.location.origin}/portfolio`)}
                    className="px-2.5 py-0.5 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-secondary dark:text-blue-300 rounded-md border border-slate-200 dark:border-slate-600 font-semibold cursor-pointer transition-colors"
                  >
                    🔗 Portfolio Page
                  </button>
                  <button
                    type="button"
                    onClick={() => insertQuickLink("Services Catalog", `${window.location.origin}/services`)}
                    className="px-2.5 py-0.5 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-secondary dark:text-blue-300 rounded-md border border-slate-200 dark:border-slate-600 font-semibold cursor-pointer transition-colors"
                  >
                    🔗 Services Page
                  </button>
                  <button
                    type="button"
                    onClick={() => insertQuickLink("Site Inspection Booking", `${window.location.origin}/contact`)}
                    className="px-2.5 py-0.5 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-secondary dark:text-blue-300 rounded-md border border-slate-200 dark:border-slate-600 font-semibold cursor-pointer transition-colors"
                  >
                    🔗 Contact & Booking
                  </button>
                </div>

                <textarea
                  required
                  rows={7}
                  value={composerBody}
                  onChange={e => setComposerBody(e.target.value)}
                  placeholder="Write your email announcement or newsletter content here..."
                  className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-sans text-xs leading-relaxed"
                ></textarea>
              </div>

              {/* Attached Media List */}
              {attachments.length > 0 && (
                <div className="p-3 bg-amber-50/40 dark:bg-amber-950/20 rounded-xl border border-amber-200/80 dark:border-amber-900/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Paperclip size={14} className="text-amber-500" />
                      Attached Broadcast Media ({attachments.length})
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">Attached & ready to send</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                    {attachments.map(att => (
                      <div key={att.id} className="relative group p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 overflow-hidden shadow-2xs">
                        <button
                          type="button"
                          onClick={() => removeAttachment(att.id)}
                          className="absolute top-1.5 right-1.5 p-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full z-10 opacity-90 transition-opacity cursor-pointer shadow-md"
                          title="Remove attachment"
                        >
                          <X size={12} />
                        </button>

                        <div className="h-20 w-full rounded-lg bg-slate-950 overflow-hidden flex items-center justify-center relative">
                          {att.type === 'video' ? (
                            <video src={att.url} className="w-full h-full object-cover" />
                          ) : (
                            <img src={att.url} alt={att.name} className="w-full h-full object-cover" />
                          )}
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/75 text-white text-[9px] font-bold rounded uppercase tracking-wider backdrop-blur-xs flex items-center gap-1">
                            {att.type === 'video' ? <VideoIcon size={10} /> : att.type === 'gif' ? <Film size={10} /> : <ImageIcon size={10} />}
                            {att.type}
                          </span>
                        </div>

                        <div className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-200 pr-4">
                          {att.name}
                        </div>
                        {att.size && <div className="text-[10px] text-slate-400 font-mono">{att.size}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsComposing(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingNewsletter}
                  className="px-6 py-2 bg-secondary hover:bg-red-700 text-white font-bold rounded-xl text-sm shadow-md transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {sendingNewsletter ? <RefreshCw size={16} className="animate-spin" /> : <Send size={16} />}
                  <span>{sendingNewsletter ? 'Sending Broadcast...' : 'Send Newsletter'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Email Preview Modal */}
      {previewModalCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/60">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">Sent Broadcast Campaign</span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  {previewModalCampaign.subject}
                </h3>
              </div>
              <button 
                onClick={() => setPreviewModalCampaign(null)} 
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-3">
                <span>Sent Date: <strong>{new Date(previewModalCampaign.sentat).toLocaleString()}</strong></span>
                <span>Recipients: <strong>{previewModalCampaign.recipientcount} active emails</strong></span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 whitespace-pre-wrap font-sans text-sm text-slate-800 dark:text-slate-200 leading-relaxed break-words break-all">
                {renderBodyTextWithLinks(previewModalCampaign.content)}
              </div>

              {/* Render Attached Media in Campaign Preview */}
              {previewModalCampaign.attachments && previewModalCampaign.attachments.length > 0 && (
                <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Paperclip size={14} className="text-amber-500" />
                    Sent Broadcast Attachments ({previewModalCampaign.attachments.length}):
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {previewModalCampaign.attachments.map(att => (
                      <div key={att.id} className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 overflow-hidden">
                          {att.type === 'video' ? (
                            <VideoIcon size={16} className="text-purple-500 shrink-0" />
                          ) : att.type === 'gif' ? (
                            <Film size={16} className="text-amber-500 shrink-0" />
                          ) : (
                            <ImageIcon size={16} className="text-blue-500 shrink-0" />
                          )}
                          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{att.name}</span>
                          {att.size && <span className="text-[10px] text-slate-400 ml-auto shrink-0 font-mono">{att.size}</span>}
                        </div>

                        {/* Media Preview */}
                        {att.type === 'video' ? (
                          <video src={att.url} controls className="w-full h-36 object-cover rounded-lg bg-black mt-1" />
                        ) : (
                          <img src={att.url} alt={att.name} className="w-full h-full max-h-44 object-cover rounded-lg bg-slate-950 mt-1" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setPreviewModalCampaign(null)}
                className="px-4 py-2 bg-primary text-white font-bold rounded-xl text-xs hover:bg-blue-900 cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Insert Hyperlink Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <LinkIcon size={18} className="text-secondary dark:text-blue-400" /> Insert Hyperlink
              </h3>
              <button 
                onClick={() => setShowLinkModal(false)} 
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleInsertLink} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Link Label / Text (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. View POP Ceiling Portfolio"
                  value={linkText}
                  onChange={e => setLinkText(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Destination URL *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. https://nataspop.com/portfolio"
                  value={linkUrl}
                  onChange={e => setLinkUrl(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowLinkModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-secondary hover:bg-secondary/90 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  Insert Hyperlink
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {/* Delete Campaign Confirmation Modal */}
      {confirmDeleteCampaign && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-rose-50/50 dark:bg-rose-950/20">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertCircle size={20} />
                <h3 className="text-base font-bold font-heading">Delete Campaign</h3>
              </div>
              <button 
                onClick={() => setConfirmDeleteCampaign(null)} 
                disabled={deletingInProgress}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Are you sure you want to permanently delete the campaign <strong>"{confirmDeleteCampaign.subject}"</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteCampaign(null)}
                disabled={deletingInProgress}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCampaign}
                disabled={deletingInProgress}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {deletingInProgress ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-rose-50/50 dark:bg-rose-950/20">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertCircle size={20} />
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">
                  Confirm Email Deletion
                </h3>
              </div>
              <button 
                onClick={() => setConfirmDeleteTarget(null)} 
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {confirmDeleteTarget.isBulk ? (
                  <>
                    Are you sure you want to permanently delete <strong>{selectedIds.length} subscriber email(s)</strong>? This action cannot be undone.
                  </>
                ) : (
                  <>
                    Are you sure you want to permanently delete the subscriber email address <strong>"{confirmDeleteTarget.email}"</strong>?
                  </>
                )}
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteTarget(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteDelete}
                disabled={deletingInProgress}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {deletingInProgress ? <RefreshCw size={14} className="animate-spin" /> : <Trash2 size={14} />}
                <span>{deletingInProgress ? 'Deleting...' : 'Delete Email'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
