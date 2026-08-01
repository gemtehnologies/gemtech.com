import { useState, type FormEvent } from 'react';
import { Facebook, Instagram, Twitter, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import AnimateOnScroll from './AnimateOnScroll';

export default function Footer() {
  const { content } = useContent();
  const companyName = content.seo?.companyName || "Natas & U POP Int'l Ltd.";
  const contact = content.contact;
  const logo = content.logo;

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    setSubmitting(true);
    

    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'Website Footer' })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setStatusMsg({ type: 'success', text: data.message });
        setEmail('');
      } else {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to subscribe. Please try again.' });
      }
    } catch (err) {
      showToast('Connection error. Please try again later.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimateOnScroll>
    <footer className="bg-[#0b1329] text-blue-100 pt-20 pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          <div className="col-span-1 md:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-6 group">
              {logo?.url && logo.displayMode !== 'textOnly' ? (
                <img
                  src={logo.url}
                  alt={logo.altText || companyName}
                  style={{ height: `${Math.min(logo.height || 40, 50)}px` }}
                  className="object-contain transition-transform group-hover:scale-105"
                />
              ) : null}
              {logo?.displayMode !== 'logoOnly' && (
                <h3
                  style={{ fontSize: logo?.textSize ? `${logo.textSize}px` : undefined }}
                  className={`font-bold font-heading text-white ${logo?.textSize ? '' : 'text-2xl'}`}
                >
                  {companyName}
                </h3>
              )}
            </Link>
            <p className="text-sm leading-relaxed mb-6 text-blue-200">
              {content.seo?.metaDescription || "Premium POP ceiling design and installation company in Nigeria. We transform spaces with modern interior finishes."}
            </p>
            <div className="flex space-x-4">
              {contact.whatsapp && (
                <a href={`https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all" title="WhatsApp">
                  <span className="font-bold text-xs">WA</span>
                </a>
              )}
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-secondary hover:text-white transition-all">
                <Facebook size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-secondary hover:text-white transition-all">
                <Instagram size={18} />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-secondary hover:text-white transition-all">
                <Twitter size={18} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold text-white mb-6">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/" className="hover:text-secondary transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-secondary transition-colors">About Us</Link></li>
              <li><Link to="/services" className="hover:text-secondary transition-colors">Services</Link></li>
              <li><Link to="/portfolio" className="hover:text-secondary transition-colors">Portfolio</Link></li>
              <li><Link to="/contact" className="hover:text-secondary transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold text-white mb-6">Our Services</h4>
            <ul className="space-y-3 text-sm">
              {(content.services || []).slice(0, 5).map((s, i) => (
                <li key={i}>{s.title}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold text-white mb-6">Newsletter</h4>
            <p className="text-sm mb-4 text-blue-200">Subscribe for the latest POP ceiling designs, catalog updates, and interior tips.</p>
            
            <form className="space-y-3 newsletter-form" onSubmit={handleSubscribe}>
              <div className="flex">
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Your email address" 
                  className="bg-white/5 border border-white/10 rounded-l-lg px-4 py-3 w-full focus:outline-none focus:border-secondary text-base md:text-sm text-white placeholder-blue-300/60" 
                />
                <button 
                  type="submit"
                  disabled={submitting}
                  className="bg-secondary px-5 py-3 rounded-r-lg font-bold hover:bg-red-700 transition-colors flex items-center justify-center shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Join'}
                </button>
              </div>

              
            </form>
          </div>
          
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-xs text-blue-300">
          <p>&copy; {new Date().getFullYear()} {companyName}. All rights reserved.</p>
          <div className="space-x-4 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
    </AnimateOnScroll>
  );
}
