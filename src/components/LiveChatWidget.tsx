import { useToast } from '../context/ToastContext';
import { useState, useEffect, useRef, type FormEvent } from 'react';
import { 
  MessageSquare, X, Send, Minimize2, Paperclip, 
  ExternalLink, Sparkles, User, RefreshCw, CheckCircle2,
  Video, Image as ImageIcon, Film, Phone, Mail, Building
} from 'lucide-react';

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

interface ChatSessionMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  location: string;
  message: string;
  date: string;
  status: string;
  isLiveChat?: boolean;
  userMessages?: UserFollowUp[];
  replies?: ReplyItem[];
}

export default function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    return localStorage.getItem('natas_live_chat_session_id');
  });
  const [chatData, setChatData] = useState<ChatSessionMessage | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  // Form State for new session
  const [visitorName, setVisitorName] = useState('');
  const [visitorContact, setVisitorContact] = useState('');
  const [projectType, setProjectType] = useState('POP Ceiling & Interior');
  const [initialMessage, setInitialMessage] = useState('');

  // Follow-up input state
  const [followUpText, setFollowUpText] = useState('');

  const [loading, setLoading] = useState(false);
  const [sendingFollowUp, setSendingFollowUp] = useState(false);
  const { showToast } = useToast();

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Poll for live updates if active session exists
  useEffect(() => {
    if (!activeSessionId) return;

    const fetchChatSession = async () => {
      try {
        const res = await fetch(`/api/messages/${activeSessionId}`);
        if (res.ok) {
          const data: ChatSessionMessage = await res.json();
          
          // Check for unread admin replies
          if (chatData && data.replies && data.replies.length > (chatData.replies?.length || 0)) {
            if (!isOpen) {
              setUnreadCount(prev => prev + (data.replies!.length - (chatData.replies?.length || 0)));
            }
          }
          setChatData(data);
        } else if (res.status === 404) {
          // session expired or deleted
          localStorage.removeItem('natas_live_chat_session_id');
          setActiveSessionId(null);
          setChatData(null);
        }
      } catch (err) {
        console.log('Error syncing live chat:', err);
      }
    };

    fetchChatSession();
    const interval = setInterval(fetchChatSession, 3000); // 3-second live sync polling

    return () => clearInterval(interval);
  }, [activeSessionId, isOpen, chatData?.replies?.length]);

  // Scroll to bottom when messages update or box opens
  useEffect(() => {
    if (isOpen && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      setUnreadCount(0);
    }
  }, [isOpen, chatData?.userMessages, chatData?.replies]);

  const handleStartChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorContact.trim() || !initialMessage.trim()) {
      showToast('Please complete all fields to start chat.', 'error');
      return;
    }

    setLoading(true);
    

    try {
      const isEmail = visitorContact.includes('@');
      const payload = {
        name: visitorName.trim(),
        email: isEmail ? visitorContact.trim() : `${visitorContact.replace(/\s+/g, '')}@livechat.client`,
        phone: !isEmail ? visitorContact.trim() : '',
        projectType: projectType,
        location: 'Website Live Chat Widget',
        message: initialMessage.trim(),
        isLiveChat: true
      };

      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (res.ok && result.data) {
        const newSessionId = result.data.id;
        localStorage.setItem('natas_live_chat_session_id', newSessionId);
        setActiveSessionId(newSessionId);
        setChatData(result.data);
      } else {
        showToast(result.error || 'Could not initiate chat session.', 'error');
      }
    } catch (err) {
      showToast('Network error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeSessionId || !followUpText.trim()) return;

    setSendingFollowUp(true);
    const textToSend = followUpText.trim();
    setFollowUpText('');

    try {
      const res = await fetch(`/api/messages/${activeSessionId}/user-reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSend })
      });

      const result = await res.json();
      if (res.ok && result.data) {
        setChatData(result.data);
      }
    } catch (err) {
      console.log('Failed to send follow-up:', err);
    } finally {
      setSendingFollowUp(false);
    }
  };

  const handleQuickPrompt = (promptText: string) => {
    if (!activeSessionId) {
      setInitialMessage(promptText);
    } else {
      setFollowUpText(promptText);
    }
  };

  const handleEndChatSession = () => {
    if (confirm('End current chat session and start fresh?')) {
      localStorage.removeItem('natas_live_chat_session_id');
      setActiveSessionId(null);
      setChatData(null);
      setInitialMessage('');
    }
  };

  const renderTextWithLinks = (text: string) => {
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
            className="underline font-bold text-blue-500 dark:text-blue-300 hover:opacity-80 inline-flex items-center gap-0.5 break-all"
          >
            {part} <ExternalLink size={11} className="inline ml-0.5" />
          </a>
        );
      }
      return part;
    });
  };

  // Compile full conversation chronologically
  const conversationTimeline: { id: string; sender: 'user' | 'admin'; text: string; date: string; attachments?: AttachmentItem[] }[] = [];
  
  if (chatData) {
    // Initial user message
    conversationTimeline.push({
      id: 'init-' + chatData.id,
      sender: 'user',
      text: chatData.message,
      date: chatData.date
    });

    // User follow-up messages
    if (chatData.userMessages) {
      chatData.userMessages.forEach(u => {
        conversationTimeline.push({
          id: u.id,
          sender: 'user',
          text: u.text,
          date: u.sentAt
        });
      });
    }

    // Admin replies
    if (chatData.replies) {
      chatData.replies.forEach(r => {
        conversationTimeline.push({
          id: r.id,
          sender: 'admin',
          text: r.body,
          date: r.sentAt,
          attachments: r.attachments
        });
      });
    }

    // Sort by date ascending
    conversationTimeline.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  return (
    <div id="live-chat-widget-container" className={`fixed z-[60] pointer-events-auto font-sans ${isOpen ? 'bottom-2 left-2 right-2 sm:right-auto sm:left-5 sm:bottom-20 flex justify-start' : 'bottom-20 left-4 sm:bottom-24 sm:left-5'}`}>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setUnreadCount(0);
          }}
          className="group relative flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-secondary text-white font-bold text-xs sm:text-sm shadow-2xl hover:bg-secondary/90 hover:scale-105 transition-all duration-300 ring-4 ring-secondary/20 cursor-pointer"
          aria-label="Open Live Chat Support"
        >
          <span className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-emerald-400"></span>
          </span>

          <MessageSquare size={16} className="text-white group-hover:rotate-12 transition-transform sm:w-[18px] sm:h-[18px]" />
          <span className="font-bold">Live Support</span>

          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow-md">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Expanded Live Chat Box */}
      {isOpen && (
        <div className="w-full sm:w-[400px] h-[82vh] max-h-[580px] sm:h-[520px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          
          {/* Header */}
          <div className="px-3.5 py-3 sm:p-4 bg-gradient-to-r from-secondary via-secondary to-blue-900 text-white flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="relative">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/10 flex items-center justify-center border border-white/20 font-bold text-xs sm:text-sm font-heading">
                  N&U
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-secondary rounded-full"></span>
              </div>
              <div>
                <h3 className="font-bold text-xs sm:text-sm tracking-wide">Natas & U Live Chat</h3>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-blue-100">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                  <span>Technical Sales Team • Online</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {activeSessionId && (
                <button
                  onClick={handleEndChatSession}
                  className="px-2 py-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10 text-[10px] font-semibold transition-colors cursor-pointer"
                  title="New Chat Session"
                >
                  Reset
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                title="Minimize chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Body */}
          {!activeSessionId ? (
            /* Registration / Initial Inquiry Form */
            <div className="p-3.5 sm:p-5 flex-1 overflow-y-auto space-y-3 sm:space-y-4">
              <div className="p-2.5 sm:p-3 bg-secondary/5 dark:bg-blue-950/40 rounded-xl border border-secondary/10 dark:border-blue-900/50 space-y-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-amber-500 shrink-0" />
                  Instant Live Customer Support
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Start a chat below. Our technical ceiling engineers will respond live to your questions & quote requests!
                </p>
              </div>

              

              <form onSubmit={handleStartChat} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Your Full Name *
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Chief Adeleke"
                      value={visitorName}
                      onChange={e => setVisitorName(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 sm:py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-base sm:text-xs font-medium focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number or Email *
                  </label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. 08030000000 or email@domain.com"
                      value={visitorContact}
                      onChange={e => setVisitorContact(e.target.value)}
                      className="w-full pl-8 pr-3 py-2.5 sm:py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-base sm:text-xs font-medium focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Project Category
                  </label>
                  <select
                    value={projectType}
                    onChange={e => setProjectType(e.target.value)}
                    className="w-full px-3 py-2.5 sm:py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-base sm:text-xs font-medium focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                  >
                    <option value="POP Ceiling & Interior">POP Ceiling & Interior</option>
                    <option value="Duplex / Villa Ceiling">Duplex / Villa Ceiling</option>
                    <option value="Commercial & Hotel Project">Commercial & Hotel Project</option>
                    <option value="Site Inspection Booking">Site Inspection Booking</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Your Message / Inquiry *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe your ceiling design needs or ask for a price quote..."
                    value={initialMessage}
                    onChange={e => setInitialMessage(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-base sm:text-xs leading-relaxed focus:ring-2 focus:ring-secondary/20 focus:outline-none font-sans"
                  ></textarea>
                </div>

                {/* Quick Prompts */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleQuickPrompt("I would like to request a free site inspection for my building in Lagos.")}
                    className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-[10px] sm:text-[11px] font-medium text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  >
                    📍 Book Site Inspection
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickPrompt("What is the cost per square meter for perimeter LED tray POP ceilings?")}
                    className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 text-[10px] sm:text-[11px] font-medium text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  >
                    💰 Price Breakdown
                  </button>
                </div>

                <div className="flex gap-2 mt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    <span>{loading ? 'Starting Live Chat...' : 'Start Live Chat'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="hidden sm:flex px-5 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs sm:text-sm shadow-sm transition-all items-center justify-center cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Active Live Chat Conversation View */
            <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-slate-950/50">
              
              {/* Session Top Info */}
              <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200/60 dark:border-slate-800 flex justify-between items-center text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                <span className="font-medium truncate max-w-[180px] sm:max-w-[220px]">Client: <strong>{chatData?.name}</strong></span>
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Connected
                </span>
              </div>

              {/* Chat Messages Stream */}
              <div ref={chatContainerRef} className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3">
                <div className="text-center my-1">
                  <span className="px-2.5 py-1 bg-slate-200/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px] font-bold rounded-full uppercase tracking-wider">
                    Live Chat Session Initiated
                  </span>
                </div>

                {conversationTimeline.map(item => (
                  <div
                    key={item.id}
                    className={`flex flex-col ${item.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-slate-400">
                      <span>{item.sender === 'user' ? 'You' : 'Natas & U Admin'}</span>
                      <span>•</span>
                      <span>{new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>

                    <div
                      className={`max-w-[88%] sm:max-w-[85%] p-2.5 sm:p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                        item.sender === 'user'
                          ? 'bg-secondary text-white rounded-br-none shadow-xs font-sans'
                          : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-bl-none shadow-sm'
                      }`}
                    >
                      {item.sender === 'admin' ? renderTextWithLinks(item.text) : item.text}

                      {/* Attachments from admin if available */}
                      {item.attachments && item.attachments.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <Paperclip size={11} /> Attached Files ({item.attachments.length}):
                          </span>
                          <div className="space-y-1.5">
                            {item.attachments.map(att => (
                              <div key={att.id} className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                                <div className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 truncate mb-1">
                                  {att.name}
                                </div>
                                {att.type === 'video' ? (
                                  <video src={att.url} controls className="w-full h-28 sm:h-32 object-cover rounded bg-black" />
                                ) : (
                                  <img src={att.url} alt={att.name} className="w-full h-28 sm:h-32 object-cover rounded bg-slate-950" />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Follow-up Input */}
              <form onSubmit={handleSendFollowUp} className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Type your reply message..."
                    value={followUpText}
                    onChange={e => setFollowUpText(e.target.value)}
                    className="flex-1 px-3 py-2.5 sm:py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-base sm:text-xs focus:ring-2 focus:ring-secondary/20 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingFollowUp || !followUpText.trim()}
                    className="p-2.5 bg-secondary hover:bg-secondary/90 text-white rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-40"
                    title="Send Message"
                  >
                    {sendingFollowUp ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="hidden sm:flex px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs shadow-sm transition-all items-center justify-center cursor-pointer"
                    title="Close Chat"
                  >
                    Close
                  </button>
                </div>
              </form>

            </div>
          )}

        </div>
      )}
    </div>
  );
}
