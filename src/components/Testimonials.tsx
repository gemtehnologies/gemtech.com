import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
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
    x: direction < 0 ? 300 : -300,
    opacity: 0,
    scale: 0.96
  })
};

export default function Testimonials() {
  const { content, loading } = useContent();
  const testimonials = content.testimonials || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<number>(1);
  const [isPaused, setIsPaused] = useState(false);

  const handleNext = useCallback(() => {
    if (testimonials.length === 0) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  const handlePrev = useCallback(() => {
    if (testimonials.length === 0) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  }, [testimonials.length]);

  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, testimonials.length, handleNext]);

  const currentTestimonial = testimonials[currentIndex];

  return (
    <section className="py-20 bg-primary text-white overflow-hidden relative">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white/5 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-secondary/10 blur-3xl pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-sm font-bold text-blue-300 uppercase tracking-widest mb-3">Testimonials</h2>
          <h3 className="text-3xl md:text-4xl font-bold font-heading text-white leading-tight">
            What Our Clients Say
          </h3>
        </div>

        {loading ? (
          <div className="relative max-w-3xl mx-auto px-4 md:px-12">
            <div className="w-full bg-white/10 backdrop-blur-md rounded-3xl p-8 md:p-10 border border-white/15 shadow-2xl relative animate-pulse space-y-6">
              {/* Star rating placeholder */}
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-5 h-5 rounded-full bg-white/20" />
                ))}
              </div>
              {/* Text lines */}
              <div className="space-y-3">
                <div className="w-full h-4 rounded-md bg-white/20" />
                <div className="w-11/12 h-4 rounded-md bg-white/20" />
                <div className="w-4/5 h-4 rounded-md bg-white/20" />
              </div>
              {/* Client profile */}
              <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                <div className="w-14 h-14 rounded-full bg-white/20 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="w-36 h-5 rounded-md bg-white/20" />
                  <div className="w-24 h-4 rounded-md bg-white/20" />
                </div>
              </div>
            </div>
            {/* Pagination dots */}
            <div className="flex items-center justify-center gap-2 mt-8">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="w-2.5 h-2.5 rounded-full bg-white/20 animate-pulse" />
              ))}
            </div>
          </div>
        ) : testimonials.length > 0 ? (
          <div 
            className="relative max-w-3xl mx-auto px-4 md:px-12"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Main Testimonial Card */}
            <div className="relative min-h-[280px] flex items-center justify-center">
              <AnimatePresence initial={false} custom={direction} mode="wait">
                {currentTestimonial && (
                  <motion.div
                    key={currentTestimonial.id || currentIndex}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.3 }
                    }}
                    className="w-full bg-white/10 backdrop-blur-md rounded-3xl p-8 md:p-10 border border-white/15 shadow-2xl relative flex flex-col justify-between"
                  >
                    <Quote className="absolute top-6 right-6 text-white/15 w-16 h-16 pointer-events-none" />
                    
                    <div>
                      <div className="flex gap-1 text-secondary mb-6">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={20} fill="currentColor" />
                        ))}
                      </div>

                      <p className="text-blue-50 text-base md:text-lg leading-relaxed mb-8 relative z-10 italic">
                        "{currentTestimonial.review}"
                      </p>
                    </div>

                    <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                      <img 
                        src={currentTestimonial.image || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces"} 
                        alt={currentTestimonial.name} 
                        className="w-14 h-14 rounded-full object-cover border-2 border-secondary shadow-md"
                      />
                      <div>
                        <h5 className="font-bold text-lg font-heading text-white">{currentTestimonial.name}</h5>
                        <p className="text-sm text-blue-200">{currentTestimonial.location}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Navigation Buttons */}
            <button
              onClick={handlePrev}
              aria-label="Previous Testimonial"
              className="absolute left-0 md:-left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-secondary text-white backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg border border-white/20 cursor-pointer"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              onClick={handleNext}
              aria-label="Next Testimonial"
              className="absolute right-0 md:-right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-secondary text-white backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-lg border border-white/20 cursor-pointer"
            >
              <ChevronRight size={22} />
            </button>

            {/* Pagination Indicators */}
            <div className="flex items-center justify-center gap-2 mt-8">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDirection(idx > currentIndex ? 1 : -1);
                    setCurrentIndex(idx);
                  }}
                  aria-label={`Go to testimonial ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === currentIndex 
                      ? 'w-8 bg-secondary' 
                      : 'w-2.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-blue-200">No testimonials available.</div>
        )}
      </div>
    </section>
  );
}

