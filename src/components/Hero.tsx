import { motion } from 'motion/react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';

export default function Hero() {
  const { content } = useContent();
  const { hero } = content;

  return (
    <section id="home" className="relative min-h-[90vh] flex items-center pt-44 sm:pt-40 md:pt-36 pb-28 md:pb-32 overflow-hidden bg-primary">
      <div className="absolute inset-0">
        <img 
          src={hero.bgImage || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2000&auto=format&fit=crop"} 
          alt="Luxury modern POP ceiling" 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-primary/60" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-secondary"></span>
            <span className="text-white text-sm font-medium tracking-wide">{hero.badge}</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold font-heading text-white leading-tight mb-6"
          >
            {hero.heading}
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-blue-100 mb-14 md:mb-16 max-w-2xl leading-relaxed"
          >
            {hero.subheading}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2"
          >
            <Link 
              to="/contact" 
              className="relative group inline-flex justify-center items-center px-8 py-4 rounded-full bg-secondary text-white font-bold text-lg hover:bg-red-700 transition-all shadow-2xl shadow-red-900/50 hover:shadow-red-600/60 hover:-translate-y-1 ring-4 ring-red-500/30 animate-pulse hover:animate-none"
            >
              <span className="absolute -top-3 -right-2 bg-yellow-400 text-slate-900 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-md tracking-wider">
                FREE ESTIMATE
              </span>
              {hero.ctaQuote || "Request a Quote"} <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/portfolio" className="inline-flex justify-center items-center px-8 py-4 rounded-full bg-white/10 text-white font-medium hover:bg-white/20 transition-all backdrop-blur-sm border border-white/20">
              {hero.ctaProjects || "View Our Projects"} <ChevronRight size={18} className="ml-2" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
