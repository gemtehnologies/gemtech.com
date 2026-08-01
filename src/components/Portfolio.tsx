import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, MapPin, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface Project {
  id: string;
  title: string;
  location: string;
  category: string;
  image: string;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 400 : -400,
    opacity: 0,
    scale: 0.96
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
    scale: 1
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 400 : -400,
    opacity: 0,
    scale: 0.96
  })
};

export default function Portfolio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<number>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [modalProject, setModalProject] = useState<Project | null>(null);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => setProjects(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', 'Residential', 'Commercial', 'Office'];

  const filteredProjects = filter === 'All' 
    ? projects 
    : projects.filter(p => p.category === filter);

  // Reset current index when category changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [filter]);

  const handleNext = useCallback(() => {
    if (filteredProjects.length === 0) return;
    setDirection(1);
    setCurrentIndex(prev => (prev + 1) % filteredProjects.length);
  }, [filteredProjects.length]);

  const handlePrev = useCallback(() => {
    if (filteredProjects.length === 0) return;
    setDirection(-1);
    setCurrentIndex(prev => (prev - 1 + filteredProjects.length) % filteredProjects.length);
  }, [filteredProjects.length]);

  // Modal Keyboard & Navigation
  const modalNext = useCallback(() => {
    if (!modalProject || filteredProjects.length === 0) return;
    const idx = filteredProjects.findIndex(p => p.id === modalProject.id);
    const nextIdx = (idx + 1) % filteredProjects.length;
    setModalProject(filteredProjects[nextIdx]);
  }, [modalProject, filteredProjects]);

  const modalPrev = useCallback(() => {
    if (!modalProject || filteredProjects.length === 0) return;
    const idx = filteredProjects.findIndex(p => p.id === modalProject.id);
    const prevIdx = (idx - 1 + filteredProjects.length) % filteredProjects.length;
    setModalProject(filteredProjects[prevIdx]);
  }, [modalProject, filteredProjects]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!modalProject) return;
      if (e.key === 'ArrowRight') modalNext();
      if (e.key === 'ArrowLeft') modalPrev();
      if (e.key === 'Escape') setModalProject(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalProject, modalNext, modalPrev]);

  // Toggle body class when modal is open to hide floating buttons
  useEffect(() => {
    if (modalProject) {
      document.body.classList.add('hide-floating-buttons');
    } else {
      document.body.classList.remove('hide-floating-buttons');
    }
    return () => document.body.classList.remove('hide-floating-buttons');
  }, [modalProject]);

  const currentProject = filteredProjects[currentIndex];

  return (
    <section id="portfolio" className="-mt-10 relative z-10 pt-10 pb-24 bg-slate-50 dark:bg-slate-900/40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading & Categories */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-3">Portfolio</h2>
          <h3 className="text-3xl md:text-4xl font-bold font-heading text-slate-900 dark:text-white leading-tight mb-6">
            Our Recent Projects
          </h3>
          
          <div className="flex flex-wrap justify-center gap-2 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  filter === cat 
                    ? 'bg-primary text-white shadow-md' 
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Portfolio Carousel Container */}
        {loading ? (
          <div className="relative max-w-5xl mx-auto">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-slate-200 dark:bg-slate-800 animate-pulse aspect-[16/9] md:aspect-[21/9] flex flex-col justify-end p-6 md:p-10 border border-slate-300/40 dark:border-slate-700/40">
              <div className="max-w-xl space-y-3">
                <div className="w-24 h-6 rounded-full bg-slate-300 dark:bg-slate-700" />
                <div className="w-3/4 max-w-md h-8 md:h-10 rounded-xl bg-slate-300 dark:bg-slate-700" />
                <div className="w-1/2 max-w-xs h-5 rounded-lg bg-slate-300 dark:bg-slate-700" />
              </div>
              <div className="absolute top-6 right-6 w-11 h-11 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
            <div className="flex items-center justify-center gap-2 mt-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700 animate-pulse" />
              ))}
            </div>
          </div>
        ) : filteredProjects.length > 0 ? (
          <div 
            className="relative max-w-5xl mx-auto"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Carousel Frame */}
            <div 
              className="relative rounded-3xl overflow-hidden shadow-2xl bg-slate-900 aspect-[16/9] md:aspect-[21/9] flex items-center justify-center cursor-pointer group"
              onClick={() => setModalProject(currentProject)}
            >
              <AnimatePresence initial={false} custom={direction} mode="wait">
                {currentProject && (
                  <motion.div
                    key={currentProject.id}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.3 }
                    }}
                    className="absolute inset-0 w-full h-full"
                  >
                    <img 
                      src={currentProject.image} 
                      alt={currentProject.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Gradient Overlay & Details */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent flex flex-col justify-end p-6 md:p-10">
                      <div className="max-w-xl text-left">
                        <span className="inline-block px-3 py-1 bg-secondary text-white text-xs font-bold rounded-full mb-3 shadow-xs">
                          {currentProject.category}
                        </span>
                        <h4 className="text-2xl md:text-3xl font-bold font-heading text-white mb-2 group-hover:text-amber-300 transition-colors">
                          {currentProject.title}
                        </h4>
                        <p className="flex items-center text-blue-100 text-sm md:text-base font-medium">
                          <MapPin size={16} className="mr-1.5 text-secondary flex-shrink-0" /> {currentProject.location}
                        </p>
                      </div>

                      <div 
                        className="absolute top-6 right-6 px-3 py-2 bg-slate-900/70 backdrop-blur-md group-hover:bg-amber-500 text-white font-semibold text-xs rounded-full flex items-center gap-1.5 transition-all duration-300 shadow-lg border border-white/20"
                      >
                        <Maximize2 size={16} />
                        <span className="hidden sm:inline">Click to Enlarge</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Arrows */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Previous Slide"
                className="absolute left-4 md:left-6 z-20 w-12 h-12 rounded-full bg-slate-900/60 hover:bg-secondary text-white backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg border border-white/10 cursor-pointer"
              >
                <ChevronLeft size={24} />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Next Slide"
                className="absolute right-4 md:right-6 z-20 w-12 h-12 rounded-full bg-slate-900/60 hover:bg-secondary text-white backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg border border-white/10 cursor-pointer"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            {/* Pagination Controls & Dot Indicators */}
            <div className="flex items-center justify-center gap-2 mt-6">
              {filteredProjects.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setDirection(idx > currentIndex ? 1 : -1);
                    setCurrentIndex(idx);
                  }}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentIndex 
                      ? 'w-8 bg-secondary' 
                      : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">No projects found for this category.</div>
        )}

        {/* Lightbox / Modal View */}
        <AnimatePresence>
          {modalProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[40] bg-slate-950/95 backdrop-blur-md flex items-start justify-center p-3 sm:p-6 pt-28 sm:pt-36"
              onClick={() => setModalProject(null)}
            >
              {/* Global Close Button (Desktop Only) */}
              <button
                onClick={() => setModalProject(null)}
                className="hidden sm:flex absolute top-28 sm:top-36 right-6 z-[50] w-12 h-12 bg-white/10 hover:bg-rose-600 text-white rounded-full items-center justify-center transition-colors cursor-pointer backdrop-blur-sm border border-white/20 shadow-xl"
                title="Close preview (Esc)"
              >
                <X size={24} />
              </button>

              <div 
                className="relative max-w-5xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col max-h-[calc(100vh-8rem)] sm:max-h-[calc(100vh-11rem)]"
                onClick={e => e.stopPropagation()}
              >
                {/* Modal Top Bar */}
                <div className="flex justify-between items-center p-3 sm:p-4 bg-slate-900 border-b border-slate-800/80 text-white z-10 shrink-0">
                  <div className="flex items-center gap-2 overflow-hidden mr-2">
                    <span className="px-2.5 py-1 bg-secondary text-white text-[10px] sm:text-xs font-bold rounded-full whitespace-nowrap shrink-0">
                      {modalProject.category}
                    </span>
                    <h3 className="text-sm sm:text-lg font-bold font-heading truncate">
                      {modalProject.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-400 hidden sm:inline mr-2">Use ← → keys</span>
                    {/* Inner Close Button (Visible on mobile, hidden on desktop where global button exists) */}
                    <button
                      onClick={() => setModalProject(null)}
                      className="sm:hidden w-10 h-10 bg-slate-800 hover:bg-rose-600 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-md border border-slate-700"
                      title="Close preview (Esc)"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>

                {/* Main Full Image View Container */}
                <div className="relative flex-1 bg-slate-950 flex items-center justify-center overflow-hidden min-h-[300px] sm:min-h-[450px]">
                  <img 
                    src={modalProject.image} 
                    alt={modalProject.title} 
                    className="w-full h-full max-h-[75vh] object-contain"
                  />

                  {/* Previous / Next Lightbox Buttons */}
                  {filteredProjects.length > 1 && (
                    <>
                      <button
                        onClick={modalPrev}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-slate-900/80 hover:bg-secondary text-white backdrop-blur-md rounded-full flex items-center justify-center transition-all cursor-pointer border border-white/10 shadow-lg"
                        title="Previous Image"
                      >
                        <ChevronLeft size={22} />
                      </button>

                      <button
                        onClick={modalNext}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-slate-900/80 hover:bg-secondary text-white backdrop-blur-md rounded-full flex items-center justify-center transition-all cursor-pointer border border-white/10 shadow-lg"
                        title="Next Image"
                      >
                        <ChevronRight size={22} />
                      </button>
                    </>
                  )}
                </div>

                {/* Modal Footer Info */}
                <div className="p-4 bg-slate-900 text-white flex justify-between items-center border-t border-slate-800">
                  <div>
                    <p className="flex items-center text-slate-300 text-xs sm:text-sm">
                      <MapPin size={14} className="mr-1 text-secondary" /> {modalProject.location}
                    </p>
                  </div>
                  <a
                    href={`/contact?project=${encodeURIComponent(modalProject.title)}`}
                    className="px-4 py-2 bg-secondary hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Request Similar Ceiling Design
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
