import { motion } from 'motion/react';
import { CheckCircle2, Shield, Clock, Award } from 'lucide-react';
import { useContent } from '../context/ContentContext';

const reasons = [
  { icon: Award, title: 'Professional Craftsmen' },
  { icon: Shield, title: 'Premium Materials' },
  { icon: Clock, title: 'Fast Project Delivery' },
  { icon: CheckCircle2, title: 'Clean Finishing' },
];

export default function About() {
  const { content } = useContent();
  const { about } = content;

  return (
    <section id="about" className="py-20 bg-slate-50 dark:bg-slate-900/50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-12 sm:mb-16"
        >
          <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-3">About Us</h2>
          <h3 className="text-3xl md:text-4xl font-bold font-heading text-slate-900 dark:text-white leading-tight">
            {about.heading}
          </h3>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="space-y-4 text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>{about.text1}</p>
              <p>{about.text2}</p>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-2">
              {reasons.map((reason, i) => (
                <div key={i} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    <reason.icon className="w-6 h-6 text-primary dark:text-blue-400" />
                  </div>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{reason.title}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl relative">
              <img 
                src={about.image || "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1200&auto=format&fit=crop"} 
                alt="Craftsmanship" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8">
                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur rounded-xl p-6 shadow-lg inline-block self-start border border-white/20 dark:border-slate-800">
                  <p className="text-primary dark:text-blue-400 font-bold text-2xl">{about.satisfaction || "100%"}</p>
                  <p className="text-slate-600 dark:text-slate-300 text-xs font-semibold uppercase tracking-wider">{about.satisfactionLabel || "Client Satisfaction"}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
