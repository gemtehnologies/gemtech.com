import { Link } from 'react-router-dom';
import Contact from '../components/Contact';
import FAQ from '../components/FAQ';
import AnimateOnScroll from '../components/AnimateOnScroll';

export default function ContactPage() {
  return (
    <div>
      {/* Page Header Banner */}
      <div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white pt-36 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none"></div>
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <nav className="flex justify-center items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">
            <Link to="/" className="hover:text-secondary transition-colors">Home</Link>
            <span>/</span>
            <span className="text-secondary font-bold">Contact Us</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-bold font-heading text-slate-900 dark:text-white mb-4">
            Contact & Consultation
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Get in touch with our team today to request a free instant site estimate, consultation, or custom POP ceiling project inquiry.
          </p>
        </div>
      </div>

      <div className="pt-6">
        <AnimateOnScroll><Contact /></AnimateOnScroll>
        <AnimateOnScroll><FAQ /></AnimateOnScroll>
      </div>
    </div>
  );
}
