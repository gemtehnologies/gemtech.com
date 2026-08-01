import { Link } from 'react-router-dom';
import Services from '../components/Services';
import Process from '../components/Process';
import FAQ from '../components/FAQ';
import CTA from '../components/CTA';
import AnimateOnScroll from '../components/AnimateOnScroll';

export default function ServicesPage() {
  return (
    <div>
      {/* Page Header Banner */}
      <div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white pt-36 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-secondary/5 blur-3xl pointer-events-none"></div>
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <nav className="flex justify-center items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">
            <Link to="/" className="hover:text-secondary transition-colors">Home</Link>
            <span>/</span>
            <span className="text-secondary font-bold">Services</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-bold font-heading text-slate-900 dark:text-white mb-4">
            Our Expertise & Services
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            From bespoke 3D ceiling design to LED ambient illumination and plasterboard installations, discover how we bring spaces to life.
          </p>
        </div>
      </div>

      <div className="pt-6">
        <AnimateOnScroll><Services /></AnimateOnScroll>
        <AnimateOnScroll><Process /></AnimateOnScroll>
        <AnimateOnScroll><FAQ /></AnimateOnScroll>
        <AnimateOnScroll><CTA /></AnimateOnScroll>
      </div>
    </div>
  );
}
