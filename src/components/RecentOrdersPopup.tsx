import { useState, useEffect } from 'react';
import { CheckCircle2, X, MapPin, Sparkles, Clock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext';

interface CustomerOrder {
  id: string;
  name: string;
  location: string;
  state: string;
  service: string;
  timeAgo: string;
  avatarColor: string;
}

const DEFAULT_NIGERIAN_ORDERS: CustomerOrder[] = [
  {
    id: 'ord-1',
    name: 'Chinedu O.',
    location: 'Lekki Phase 1',
    state: 'Lagos',
    service: '3D Living Room POP Ceiling & LED Cove',
    timeAgo: '3 minutes ago',
    avatarColor: 'bg-blue-600'
  },
  {
    id: 'ord-2',
    name: 'Amina B.',
    location: 'Maitama',
    state: 'Abuja (FCT)',
    service: 'Luxury Master Bedroom POP Tray Ceiling',
    timeAgo: '7 minutes ago',
    avatarColor: 'bg-emerald-600'
  },
  {
    id: 'ord-3',
    name: 'Emeka K.',
    location: 'GRA Phase 2',
    state: 'Port Harcourt',
    service: 'Classic Perimeter Ceiling & Cornice Design',
    timeAgo: '12 minutes ago',
    avatarColor: 'bg-amber-600'
  },
  {
    id: 'ord-4',
    name: 'Babajide A.',
    location: 'Ikeja GRA',
    state: 'Lagos',
    service: 'Full Duplex POP Ceiling & TV Console Panel',
    timeAgo: '18 minutes ago',
    avatarColor: 'bg-indigo-600'
  },
  {
    id: 'ord-5',
    name: 'Nkechi E.',
    location: 'Independence Layout',
    state: 'Enugu',
    service: 'Modern Dining Room Suspended Ceiling',
    timeAgo: '25 minutes ago',
    avatarColor: 'bg-purple-600'
  },
  {
    id: 'ord-6',
    name: 'Olumide P.',
    location: 'Bodija',
    state: 'Ibadan, Oyo State',
    service: 'Commercial Office POP Grid & Spotlights',
    timeAgo: '32 minutes ago',
    avatarColor: 'bg-rose-600'
  },
  {
    id: 'ord-7',
    name: 'Zainab S.',
    location: 'Asokoro',
    state: 'Abuja (FCT)',
    service: 'Custom Villa POP Interior Finishes',
    timeAgo: '41 minutes ago',
    avatarColor: 'bg-teal-600'
  },
  {
    id: 'ord-8',
    name: 'Kelechi U.',
    location: 'Ewet Housing Estate',
    state: 'Uyo, Akwa Ibom',
    service: 'Sitting Room POP Ceiling + Wall Accent',
    timeAgo: '50 minutes ago',
    avatarColor: 'bg-cyan-600'
  }
];

export default function RecentOrdersPopup() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const { content } = useContent();

  const phone = content?.contact?.whatsapp || '08067209329';
  const formattedNumber = phone.replace(/\D/g, '').replace(/^0/, '234');
  const whatsappNumber = formattedNumber.length > 0 ? formattedNumber : '2348067209329';

  useEffect(() => {
    // Initial popup delay (show after 3.5 seconds)
    const initialTimer = setTimeout(() => {
      if (!isDismissed) {
        setIsVisible(true);
      }
    }, 3500);

    return () => clearTimeout(initialTimer);
  }, [isDismissed]);

  useEffect(() => {
    if (isDismissed || isPaused) return;

    // Cycle order popups every 8 seconds
    const interval = setInterval(() => {
      setIsVisible(false);
      
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % DEFAULT_NIGERIAN_ORDERS.length);
        setIsVisible(true);
      }, 800); // 800ms fade transition
    }, 9000);

    return () => clearInterval(interval);
  }, [isDismissed, isPaused]);

  if (isDismissed) return null;

  const currentOrder = DEFAULT_NIGERIAN_ORDERS[currentIndex];

  const handleOrderClick = () => {
    const msg = encodeURIComponent(`Hello Natas & U POP Int'l Ltd, I saw a recent order for "${currentOrder.service}" from ${currentOrder.location}, ${currentOrder.state}. I would like to get a quote for a similar design for my project.`);
    window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, '_blank');
  };

  return (
    <div className="fixed bottom-5 left-4 sm:left-6 z-40 pointer-events-auto max-w-[330px] sm:max-w-[360px] w-full">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="group relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 shadow-2xl rounded-2xl p-3.5 sm:p-4 text-slate-800 dark:text-slate-100 transition-all hover:border-primary/50 dark:hover:border-blue-500/50"
          >
            {/* Dismiss Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsDismissed(true);
              }}
              className="absolute top-2.5 right-2.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors cursor-pointer"
              title="Close notifications"
              aria-label="Close notification"
            >
              <X size={14} />
            </button>

            <div onClick={handleOrderClick} className="cursor-pointer space-y-2.5">
              {/* Header Badge */}
              <div className="flex items-center gap-2 pr-6">
                <span className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
                  <CheckCircle2 size={12} className="shrink-0" /> Verified POP Order
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1 ml-auto">
                  <Clock size={11} /> {currentOrder.timeAgo}
                </span>
              </div>

              {/* Customer Details */}
              <div className="flex items-start gap-3 pt-0.5">
                {/* Avatar Icon */}
                <div className={`w-9 h-9 rounded-full ${currentOrder.avatarColor} text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-md ring-2 ring-white dark:ring-slate-800`}>
                  {currentOrder.name.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {currentOrder.name}
                    </h5>
                    <span className="inline-flex items-center text-[11px] font-semibold text-primary dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.2 rounded border border-blue-100 dark:border-blue-900/40">
                      <MapPin size={10} className="mr-0.5 shrink-0" />
                      {currentOrder.location}, {currentOrder.state}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-tight">
                    Ordered: <span className="font-semibold text-slate-800 dark:text-slate-100">{currentOrder.service}</span>
                  </p>
                </div>
              </div>

              {/* Footer CTA Line */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-primary dark:text-blue-400 font-bold group-hover:underline">
                <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400 font-normal">
                  <Sparkles size={12} className="text-amber-500" /> Click to order similar design
                </span>
                <span className="inline-flex items-center gap-0.5">
                  Request Quote <ArrowRight size={12} />
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
