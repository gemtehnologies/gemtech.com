import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';

export default function PagePreloader() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Prevent scrolling while preloader is active
    document.body.style.overflow = 'hidden';

    // Simulate progress load
    const interval = setInterval(() => {
      // Just wait a little bit then hide
      clearInterval(interval);
      setIsLoading(false);
      document.body.style.overflow = '';
    }, 800);

    const handleWindowLoad = () => {
      clearInterval(interval);
      setIsLoading(false);
      document.body.style.overflow = '';
    };

    if (document.readyState === 'complete') {
      clearInterval(interval);
      setIsLoading(false);
      document.body.style.overflow = '';
    } else {
      window.addEventListener('load', handleWindowLoad);
    }

    return () => {
      clearInterval(interval);
      window.removeEventListener('load', handleWindowLoad);
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0,
            transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
          }}
          className="fixed inset-0 z-[99999] bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden select-none"
        >
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
            <span className="text-sm font-medium tracking-widest uppercase text-slate-300 animate-pulse">Loading</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
