import { useState, type FormEvent } from 'react';
import { MapPin, Phone, Mail, Clock, Send, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useContent } from '../context/ContentContext';

export default function Contact() {
  const { content } = useContent();
  const { contact } = content;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    projectType: 'Residential',
    location: '',
    budget: '',
    message: ''
  });
  const [status, setStatus] = useState('');
  const { showToast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('Sending...');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setStatus('Message sent successfully!');
        setFormData({ name: '', phone: '', email: '', projectType: 'Residential', location: '', budget: '', message: '' });
      } else {
        setStatus('Failed to send message.');
      }
    } catch (err) {
      setStatus('Error sending message.');
    }
  };

  return (
    <section id="contact" className="pt-10 pb-24 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-base md:text-sm font-bold text-secondary uppercase tracking-widest mb-3">Get in Touch</h2>
          <h3 className="text-3xl md:text-4xl font-bold font-heading text-slate-900 dark:text-white leading-tight">
            Let's Discuss Your Next Project
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Contact Info */}
          <div>
            <div className="space-y-8 mb-10">
              <div className="flex items-start">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-primary mr-4 shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">Office Address</h4>
                  <p className="text-slate-600">{contact.address}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-primary mr-4 shrink-0">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">Phone & WhatsApp</h4>
                  <p className="text-slate-600">{contact.phone}</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-primary mr-4 shrink-0">
                  <Mail size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">Email Address</h4>
                  <p className="text-slate-600">{contact.email}</p>
                </div>
              </div>

              <div className="flex items-start">
                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-primary mr-4 shrink-0">
                  <Clock size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">Business Hours</h4>
                  <p className="text-slate-600">{contact.hours}</p>
                </div>
              </div>
            </div>
            
            <div className="w-full h-64 bg-slate-200 rounded-2xl overflow-hidden relative grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
              {/* Fallback Map Image */}
              <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80" alt="Map" className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-slate-900 text-white p-8 md:p-10 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-secondary text-white text-xs font-black uppercase px-4 py-1.5 rounded-bl-xl tracking-wider shadow-md">
              Free Site Estimate
            </div>

            <div className="mb-6">
              <span className="text-secondary font-bold text-xs uppercase tracking-widest block mb-1">Get Pricing & Cost Estimate</span>
              <h3 className="text-3xl font-bold font-heading text-white">Request a Free Quote</h3>
              <p className="text-blue-200 text-base md:text-sm mt-1">Fill in your project details below and our team will get back to you within 24 hours.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4 contact-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">Full Name *</label>
                  <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all text-base md:text-sm" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">Phone Number *</label>
                  <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all text-base md:text-sm" placeholder="+234..." />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">Email Address *</label>
                  <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all text-base md:text-sm" placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-blue-200 mb-1">Project Type</label>
                  <select value={formData.projectType} onChange={e => setFormData({...formData, projectType: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all text-base md:text-sm">
                    <option>Residential POP Ceiling</option>
                    <option>Commercial Ceiling</option>
                    <option>Church / Assembly</option>
                    <option>Hotel / Lounge</option>
                    <option>Wall Mouldings & Trims</option>
                    <option>Renovation / Repair</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1">Project Location (State / City) *</label>
                <input type="text" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all text-base md:text-sm" placeholder="E.g. Lekki, Lagos" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-blue-200 mb-1">Project Details / Measurements</label>
                <textarea required rows={3} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-all text-base md:text-sm" placeholder="Describe the ceiling style, rooms, or approximate size in sq meters..."></textarea>
              </div>

              <button type="submit" disabled={status === 'Sending...'} className="w-full flex justify-center items-center py-4 px-6 rounded-xl bg-secondary text-white font-bold text-base hover:bg-red-700 transition-all shadow-xl hover:shadow-red-600/50 mt-4 ring-2 ring-red-400/30 disabled:opacity-70 disabled:cursor-not-allowed">
                {status === 'Sending...' ? (
                  <><Loader2 size={18} className="animate-spin mr-2" /> Submitting Request...</>
                ) : (
                  <>Submit Request <Send size={18} className="ml-2" /></>
                )}
              </button>
              
              
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
