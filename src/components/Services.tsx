import { motion } from 'motion/react';
import { Palette, Hammer, Sparkles, Building2, Home, Grid } from 'lucide-react';
import { useContent } from '../context/ContentContext';

const iconMap = [Palette, Hammer, Sparkles, Grid, Building2, Home];

export default function Services() {
  const { content } = useContent();
  const services = content.services || [];

  return (
    <section id="services" className="pt-10 pb-24 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-3">Our Expertise</h2>
          <h3 className="text-3xl md:text-4xl font-bold font-heading text-slate-900 dark:text-white leading-tight">
            Premium Ceiling Services
          </h3>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            From conceptual design to final installation, we provide a comprehensive range of interior ceiling solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const IconComp = iconMap[index % iconMap.length];
            return (
              <motion.div
                key={service.id || index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group bg-slate-50 dark:bg-slate-900 rounded-2xl p-8 text-center hover:bg-primary dark:hover:bg-blue-900 transition-colors duration-300 shadow-sm hover:shadow-xl border border-slate-100 dark:border-slate-800"
              >
                <div className="w-14 h-14 rounded-xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <IconComp className="w-7 h-7 text-secondary" />
                </div>
                <h4 className="text-xl font-bold font-heading text-slate-900 dark:text-white mb-3 group-hover:text-white transition-colors">
                  {service.title}
                </h4>
                <p className="text-slate-600 dark:text-slate-300 group-hover:text-blue-100 transition-colors leading-relaxed">
                  {service.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
