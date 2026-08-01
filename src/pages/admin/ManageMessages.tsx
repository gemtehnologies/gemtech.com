import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { 
  Mail, Calendar, User, Phone, MapPin, Send, Reply, CheckCircle2, 
  Clock, Search, Trash2, ExternalLink, Sparkles, X, History, AlertCircle,
  Paperclip, Link as LinkIcon, Image as ImageIcon, Video as VideoIcon, Film, Plus, MessageSquare
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

interface AttachmentItem {
  id: string;
  name: string;
  type: 'image' | 'gif' | 'video' | 'file';
  url: string;
  size?: string;
}

interface ReplyItem {
  id: string;
  subject: string;
  body: string;
  sentAt: string;
  sentBy: string;
  attachments?: AttachmentItem[];
}

interface UserFollowUp {
  id: string;
  text: string;
  sentAt: string;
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
  status?: 'New' | 'Replied';
  isLiveChat?: boolean;
  userMessages?: UserFollowUp[];
  replies?: ReplyItem[];
}

export default function ManageMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'New' | 'Live Chat' | 'Replied'>('All');
  
  // Quick Inline Reply State per message ID
  const [quickReplyText, setQuickReplyText] = useState<Record<string, string>>({});
  const [quickReplySending, setQuickReplySending] = useState<Record<string, boolean>>({});

  // Reply Modal State
  const [activeReplyingMessage, setActiveReplyingMessage] = useState<Message | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  
  // Link Insertion Modal State
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');

  const [sending, setSending] = useState(false);
  const { showToast } = useToast();

  // Expanded History Toggle
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  
  // Delete confirmation
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMessages = () => {
    fetch('/api/messages')
      .then(res => res.json())
      .then(data => {
        setMessages(data.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 4000); // 4-second live polling for incoming chat inquiries
    return () => clearInterval(interval);
  }, []);

  const openReplyModal = (msg: Message) => {
    setActiveReplyingMessage(msg);
    setAttachments([]);
    
    const isLive = msg.isLiveChat || msg.location.includes('Live Chat') || (msg.userMessages && msg.userMessages.length > 0);

    if (isLive) {
      setEmailSubject(`Live Chat Reply - ${msg.projectType} [Natas & U]`);
      setEmailBody(
        `Hello ${msg.name},\n\nThank you for reaching out via Natas & U Live Chat!\n\nRegarding your inquiry for ${msg.projectType}: We would be delighted to assist you with your project in ${msg.location}.\n\nWould you like us to send a field engineer for a free site inspection, or send pricing details for your floor area?\n\nBest regards,\nCustomer Support Team\nNatas & U POP Int'l Ltd`
      );
    } else {
      setEmailSubject(`Re: Quote Request - ${msg.projectType} [Natas & U POP Int'l]`);
      setEmailBody(
        `Dear ${msg.name},\n\nThank you for reaching out to Natas & U POP Int'l Ltd regarding your ${msg.projectType} project in ${msg.location}.\n\nWe have reviewed your request: "${msg.message}"\n\nOur technical estimation team would be pleased to schedule a free site inspection to inspect your ceiling layout and provide a formal written quotation.\n\nPlease let us know your preferred date and time for a quick visit, or reply directly to this email.\n\nWarm regards,\nManagement Team\nNatas & U POP Int'l Ltd\nCall/WhatsApp: +234 803 000 0000`
      );
    }
  };

  const handleSendQuickLiveReply = async (msgId: string, textOverride?: string) => {
    const textToSend = textOverride || quickReplyText[msgId];
    if (!textToSend || !textToSend.trim()) return;

    setQuickReplySending(prev => ({ ...prev, [msgId]: true }));
    

    try {
      const res = await fetch(`/api/messages/${msgId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: 'Live Chat Response',
          body: textToSend.trim(),
          attachments: []
        }),
      });

      if (res.ok) {
        setQuickReplyText(prev => ({ ...prev, [msgId]: '' }));
        showToast(`Live reply sent! Client will see it immediately in their chat box.` , 'success');
        fetchMessages();
      } else {
        const errData = await res.json();
        showToast(errData.error || 'Failed to send live reply' , 'error');
      }
    } catch {
      showToast('Network error sending live chat reply.' , 'error');
    } finally {
      setQuickReplySending(prev => ({ ...prev, [msgId]: false }));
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

    setEmailBody(prev => prev ? `${prev}\n\n🔗 ${textToInsert}` : `🔗 ${textToInsert}`);
    setLinkText('');
    setLinkUrl('');
    setShowLinkModal(false);
  };

  const insertQuickLink = (title: string, url: string) => {
    const textToInsert = `${title}: ${url}`;
    setEmailBody(prev => prev ? `${prev}\n\n🔗 ${textToInsert}` : `🔗 ${textToInsert}`);
  };

  const applyTemplate = (type: 'quote' | 'inspection' | 'specs' | 'general') => {
    if (!activeReplyingMessage) return;
    const msg = activeReplyingMessage;

    if (type === 'quote') {
      setEmailSubject(`Formal Cost Estimate & Quotation: ${msg.projectType}`);
      setEmailBody(
        `Dear ${msg.name},\n\nThank you for contacting Natas & U POP Int'l Ltd for your ${msg.projectType} ceiling project.\n\nBased on your specifications for ${msg.location}, here is an initial estimate outline:\n- Estimated Scope: ${msg.projectType}\n- Preliminary Budget Range: ₦750,000 - ₦1,400,000 (Subject to final site measurement)\n- Material Quality: Premium Grade Gypsum Plaster & Reinforced Fibre\n- Installation Schedule: 4-6 Business Days\n\n🔗 View Portfolio: ${window.location.origin}/portfolio\n\nTo lock in an exact quotation, we can deploy a field engineer to your site. Kindly reply to confirm your availability.\n\nBest regards,\nNatas & U POP Int'l Ltd`
      );
    } else if (type === 'inspection') {
      setEmailSubject(`Site Inspection Schedule Request - ${msg.location}`);
      setEmailBody(
        `Dear ${msg.name},\n\nRegarding your POP ceiling inquiry for ${msg.projectType} in ${msg.location}, we would like to offer a complimentary site inspection.\n\nOur Senior Site Engineer can visit your property this week to take exact laser measurements and discuss design medallions, LED tray cutouts, and lighting designs.\n\nAvailable inspection slots:\n- Option A: Thursday at 11:00 AM\n- Option B: Saturday at 1:00 PM\n\nPlease let us know which time works best for you.\n\nWarm regards,\nSite Operations Team`
      );
    } else if (type === 'specs') {
      setEmailSubject(`Additional Measurement Details Needed - ${msg.projectType}`);
      setEmailBody(
        `Dear ${msg.name},\n\nThank you for choosing Natas & U POP Int'l Ltd.\n\nTo help us calculate your custom quote accurately, could you please provide a few additional details?\n1. Approximate floor area or ceiling height (e.g. sqm or feet).\n2. Preferred design style (e.g. Modern Minimalist LED Tray, Classic Mouldings, Curved POP).\n3. Any existing architectural drawings or room photos.\n\nYou can reply directly to this email with photos or drawings attached.\n\nBest regards,\nCustomer Support Team`
      );
    } else {
      setEmailSubject(`Re: Inquiry - ${msg.projectType}`);
      setEmailBody(
        `Dear ${msg.name},\n\nThank you for your message regarding ${msg.projectType}.\n\nWe have received your request and our team is reviewing your project requirements. We will get back to you shortly with full details.\n\nFeel free to call us directly at +234 803 000 0000 if you have urgent questions.\n\nWarm regards,\nNatas & U POP Int'l Ltd`
      );
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeReplyingMessage) return;

    setSending(true);
    

    try {
      const res = await fetch(`/api/messages/${activeReplyingMessage.id}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          subject: emailSubject, 
          body: emailBody,
          attachments: attachments 
        }),
      });

      const data = await res.json();
      if (res.ok) {
        if (data.warning) {
          setNotification({ type: 'success', text: `Reply recorded, but email delivery failed: ${data.warning}` });
        } else {
          setNotification({ type: 'success', text: `Reply successfully recorded and sent to ${activeReplyingMessage.email}!` });
        }
        setActiveReplyingMessage(null);
        setAttachments([]);
        fetchMessages();
      } else {
        showToast(data.error || 'Failed to send reply' , 'error');
      }
    } catch {
      showToast('Network error sending email response.' , 'error');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      const res = await fetch(`/api/messages/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMessages(prev => prev.filter(m => m.id !== id));
        setDeletingId(null);
      }
    } catch {
      alert('Failed to delete message.');
    }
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

  const filteredMessages = messages.filter(msg => {
    const matchesSearch = 
      msg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.projectType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.message.toLowerCase().includes(searchQuery.toLowerCase());

    const isLiveChat = Boolean(msg.isLiveChat || msg.location.includes('Live Chat') || (msg.userMessages && msg.userMessages.length > 0));
    const isReplied = msg.status === 'Replied' || (msg.replies && msg.replies.length > 0);

    const matchesStatus = 
      statusFilter === 'All' || 
      (statusFilter === 'Live Chat' && isLiveChat) ||
      (statusFilter === 'New' && !isReplied) || 
      (statusFilter === 'Replied' && isReplied);

    return matchesSearch && matchesStatus;
  });

  const liveChatCount = messages.filter(m => Boolean(m.isLiveChat || m.location.includes('Live Chat') || (m.userMessages && m.userMessages.length > 0))).length;
  const newCount = messages.filter(m => !(m.status === 'Replied' || (m.replies && m.replies.length > 0))).length;
  const repliedCount = messages.filter(m => m.status === 'Replied' || (m.replies && m.replies.length > 0)).length;

  if (loading) return <div className="p-6 text-slate-600 dark:text-slate-400 font-medium">Loading client inquiries & quote requests...</div>;

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-heading">
            Quote Requests & Client Inquiries
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Manage incoming estimates and reply to website live chat inquiries directly to clients in real-time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 rounded-full text-xs font-bold flex items-center gap-1.5 animate-pulse">
            <MessageSquare size={13} /> {liveChatCount} Live Chats
          </span>
          <span className="px-3 py-1 bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 rounded-full text-xs font-bold flex items-center gap-1.5">
            <Clock size={12} /> {newCount} New / Pending
          </span>
          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 rounded-full text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 size={12} /> {repliedCount} Replied
          </span>
        </div>
      </div>

      

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search quotes by client, email, project type..."
            className="w-full pl-9 pr-8 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-auto text-xs overflow-x-auto">
          {(['All', 'Live Chat', 'New', 'Replied'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {st === 'All' ? 'All Inquiries' : st === 'Live Chat' ? `💬 Live Chat (${liveChatCount})` : st === 'New' ? `Pending (${newCount})` : `Replied (${repliedCount})`}
            </button>
          ))}
        </div>
      </div>

      {/* Quote Request Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6">
        {filteredMessages.map(msg => {
          const isReplied = msg.status === 'Replied' || (msg.replies && msg.replies.length > 0);
          const hasHistory = msg.replies && msg.replies.length > 0;
          const isHistoryExpanded = expandedHistoryId === msg.id;

          return (
            <div key={msg.id} className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl shadow-xs border border-slate-200 dark:border-slate-800 transition-colors space-y-4">
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 dark:bg-blue-500/20 text-primary dark:text-blue-400 rounded-xl flex items-center justify-center font-bold shrink-0">
                    <User size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base sm:text-lg flex items-center gap-2">
                      {msg.name}
                      {isReplied ? (
                        <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 rounded-md text-[11px] font-extrabold flex items-center gap-1">
                          <CheckCircle2 size={12} /> Replied
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 rounded-md text-[11px] font-extrabold flex items-center gap-1">
                          <Clock size={12} /> Needs Response
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center mt-0.5">
                      <Calendar size={13} className="mr-1 shrink-0 text-slate-400" />
                      Received {new Date(msg.date).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {(msg.isLiveChat || msg.location.includes('Live Chat')) && (
                    <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1 animate-pulse">
                      <MessageSquare size={13} /> Live Chat Inquiry
                    </span>
                  )}
                  <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold">
                    {msg.projectType}
                  </span>
                  <button
                    onClick={() => setDeletingId(msg.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                    title="Delete Inquiry"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Inquiry Content */}
              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl text-slate-800 dark:text-slate-200 text-xs sm:text-sm leading-relaxed border border-slate-100 dark:border-slate-800/80 space-y-2">
                <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Client Note / Initial Inquiry</div>
                <div className="italic text-slate-800 dark:text-slate-200">"{msg.message}"</div>

                {/* Visitor Follow-up messages if present */}
                {msg.userMessages && msg.userMessages.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-2">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <MessageSquare size={13} className="text-secondary dark:text-blue-400" />
                      Follow-up Visitor Messages ({msg.userMessages.length}):
                    </div>
                    {msg.userMessages.map(uMsg => (
                      <div key={uMsg.id} className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col space-y-1">
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                          <span className="font-bold text-slate-700 dark:text-slate-300">Client Message</span>
                          <span>{new Date(uMsg.sentAt).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-slate-800 dark:text-slate-200">{uMsg.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Inline Quick Live Chat Reply Bar for Live Chat / Inquiry Messages */}
              {(msg.isLiveChat || msg.location.includes('Live Chat') || (msg.userMessages && msg.userMessages.length > 0)) && (
                <div className="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/80 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                      <MessageSquare size={14} className="text-emerald-600 dark:text-emerald-400" />
                      Real-Time Live Chat Response
                    </span>
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      Syncs directly to client's floating widget
                    </span>
                  </div>

                  {/* Quick response preset prompt chips */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSendQuickLiveReply(msg.id, `Hello ${msg.name}! Thank you for chatting with Natas & U POP Int'l. How can we assist you with your ceiling design today?`)}
                      disabled={quickReplySending[msg.id]}
                      className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    >
                      👋 Greeting
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendQuickLiveReply(msg.id, `We can schedule a free site inspection for your property in ${msg.location}. What date works for you?`)}
                      disabled={quickReplySending[msg.id]}
                      className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    >
                      📍 Free Site Inspection
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendQuickLiveReply(msg.id, `Our POP ceiling installation price starts from ₦6,500 - ₦8,500 per square meter depending on LED tray design.`)}
                      disabled={quickReplySending[msg.id]}
                      className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    >
                      💰 Pricing Info
                    </button>
                  </div>

                  {/* Input box */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type live response to client..."
                      value={quickReplyText[msg.id] || ''}
                      onChange={e => setQuickReplyText(prev => ({ ...prev, [msg.id]: e.target.value }))}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendQuickLiveReply(msg.id);
                        }
                      }}
                      className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                    />
                    <button
                      onClick={() => handleSendQuickLiveReply(msg.id)}
                      disabled={quickReplySending[msg.id] || !quickReplyText[msg.id]?.trim()}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-40 flex items-center gap-1.5 shrink-0"
                    >
                      <Send size={13} />
                      <span>{quickReplySending[msg.id] ? 'Sending...' : 'Send Live'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Contact Meta Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-300 pt-1">
                <div className="flex items-center truncate">
                  <Mail size={15} className="mr-2 text-primary shrink-0" />
                  <a href={`mailto:${msg.email}`} className="hover:underline truncate font-medium text-slate-800 dark:text-slate-200">{msg.email}</a>
                </div>
                <div className="flex items-center">
                  <Phone size={15} className="mr-2 text-emerald-500 shrink-0" />
                  <a href={`tel:${msg.phone}`} className="hover:underline font-medium text-slate-800 dark:text-slate-200">{msg.phone}</a>
                </div>
                <div className="flex items-center">
                  <MapPin size={15} className="mr-2 text-amber-500 shrink-0" />
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200">{msg.location}</span>
                </div>
              </div>

              {/* Sent Reply History Accordion */}
              {hasHistory && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => setExpandedHistoryId(isHistoryExpanded ? null : msg.id)}
                    className="text-xs font-semibold text-secondary dark:text-blue-400 hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <History size={14} />
                    {isHistoryExpanded ? 'Hide Sent Reply History' : `View Sent Email Response (${msg.replies?.length})`}
                  </button>

                  {isHistoryExpanded && (
                    <div className="mt-3 space-y-4 bg-blue-50/50 dark:bg-blue-950/20 p-4 rounded-xl border border-blue-100 dark:border-blue-900/40">
                      {msg.replies?.map(rep => (
                        <div key={rep.id} className="space-y-2 text-xs">
                          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 font-medium">
                            <span className="font-bold text-slate-800 dark:text-slate-200">Subject: {rep.subject}</span>
                            <span>{new Date(rep.sentAt).toLocaleString()}</span>
                          </div>
                          <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-sans bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 mt-1">
                            {renderBodyTextWithLinks(rep.body)}
                          </div>

                          {/* Render Attached Media in History */}
                          {rep.attachments && rep.attachments.length > 0 && (
                            <div className="mt-2 bg-slate-100 dark:bg-slate-800/80 p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                              <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                <Paperclip size={13} className="text-amber-500" />
                                Sent Attachments ({rep.attachments.length}):
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {rep.attachments.map(att => (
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
                                      <img src={att.url} alt={att.name} className="w-full h-36 object-cover rounded-lg bg-slate-950 mt-1" />
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {isReplied ? 'Last responded via email' : 'Action Required: Send cost quote or site inspection invite'}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: Quote Request - ${msg.projectType} [Natas & U POP Int'l]`)}&body=${encodeURIComponent(`Dear ${msg.name},\n\nThank you for reaching out to Natas & U POP Int'l Ltd regarding your ${msg.projectType} project in ${msg.location}.\n\n`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink size={14} /> Mail App
                  </a>
                  <button
                    onClick={() => openReplyModal(msg)}
                    className="px-4 py-1.5 bg-secondary hover:bg-secondary/90 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  >
                    <Reply size={15} /> Respond & Send Email Quote
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredMessages.length === 0 && (
          <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-slate-500 dark:text-slate-400">
            <Mail size={48} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No Quote Requests Found</h3>
            <p className="text-xs">No client messages match your current search or status filter.</p>
          </div>
        )}
      </div>

      {/* Reply Modal */}
      {activeReplyingMessage && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
            {/* Modal Header */}
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary/20 rounded-xl text-secondary">
                  <Send size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base sm:text-lg">Respond to Quote Request</h3>
                  <p className="text-xs text-slate-400">Sending email to: <strong className="text-white">{activeReplyingMessage.email}</strong></p>
                </div>
              </div>
              <button onClick={() => setActiveReplyingMessage(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={20} />
              </button>
            </div>

            {/* Quick Templates bar */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                <Sparkles size={14} className="text-amber-500" /> Apply Quick Response Preset:
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => applyTemplate('quote')}
                  className="px-3 py-1 bg-white dark:bg-slate-700 hover:bg-secondary/10 border border-slate-200 dark:border-slate-600 rounded-lg font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  📋 Formal Cost Estimate
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate('inspection')}
                  className="px-3 py-1 bg-white dark:bg-slate-700 hover:bg-secondary/10 border border-slate-200 dark:border-slate-600 rounded-lg font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  🏗️ Site Inspection Schedule
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate('specs')}
                  className="px-3 py-1 bg-white dark:bg-slate-700 hover:bg-secondary/10 border border-slate-200 dark:border-slate-600 rounded-lg font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  📐 Request Specs / Area
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate('general')}
                  className="px-3 py-1 bg-white dark:bg-slate-700 hover:bg-secondary/10 border border-slate-200 dark:border-slate-600 rounded-lg font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  💬 Quick Consultation
                </button>
              </div>
            </div>

            {/* Reply Form */}
            <form onSubmit={handleSendReply} className="p-6 space-y-4">
              {/* Original Client Snippet */}
              <div className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-xl text-xs text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700">
                <strong className="text-slate-800 dark:text-slate-200">Original Request ({activeReplyingMessage.projectType}):</strong> "{activeReplyingMessage.message}"
              </div>

              {/* Subject Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email Subject Line *
                </label>
                <input
                  type="text"
                  required
                  value={emailSubject}
                  onChange={e => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                />
              </div>

              {/* Body Textarea & Toolbar */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Email Reply Message *
                  </label>

                  {/* Attachment & Hyperlink Action Buttons */}
                  <div className="flex items-center gap-2">
                    <input
                      id="attachment-file-input"
                      type="file"
                      multiple
                      accept="image/*,video/*,.gif"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    <label
                      htmlFor="attachment-file-input"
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
                  value={emailBody}
                  onChange={e => setEmailBody(e.target.value)}
                  placeholder="Type your email response body here..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs leading-relaxed focus:ring-2 focus:ring-secondary/20 focus:outline-none font-sans"
                ></textarea>
              </div>

              {/* Attached Media List */}
              {attachments.length > 0 && (
                <div className="p-3 bg-amber-50/40 dark:bg-amber-950/20 rounded-xl border border-amber-200/80 dark:border-amber-900/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Paperclip size={14} className="text-amber-500" />
                      Attached Media ({attachments.length})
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

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between">
                <a
                  href={`mailto:${activeReplyingMessage.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
                >
                  <ExternalLink size={14} /> Open in external mail app
                </a>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveReplyingMessage(null)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {sending ? <><Loader2 size={15} className="animate-spin" /> Sending...</> : <><Send size={15} /> Send Email Response</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Delete Quote Request?</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Are you sure you want to delete this client inquiry? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteMessage(deletingId)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Delete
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
    </div>
  );
}
