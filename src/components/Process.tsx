import { motion } from 'motion/react';

const steps = [
  { number: '01', title: 'Consultation', desc: 'We discuss your vision, budget, and measure the space.' },
  { number: '02', title: 'Design', desc: 'Custom 3D concepts are created for your approval.' },
  { number: '03', title: 'Production', desc: 'Premium materials are prepared for your specific design.' },
  { number: '04', title: 'Installation', desc: 'Expert fitting and precise structural mounting.' },
  { number: '05', title: 'Inspection', desc: 'Rigorous quality check for structural integrity.' },
  { number: '06', title: 'Delivery', desc: 'Flawless finishing and handover of the project.' },
];

export default function Process() {
  return (
    <section className="pt-10 pb-24 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold text-secondary uppercase tracking-widest mb-3">How We Work</h2>
          <h3 className="text-3xl md:text-4xl font-bold font-heading text-slate-900 leading-tight">
            Our Proven Process
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 relative">
          {/* Connecting line for desktop */}
          <div className="hidden lg:block absolute top-8 left-[10%] right-[10%] h-[2px] bg-slate-100 z-0"></div>
          
          {steps.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative z-10 flex flex-col items-center text-center group"
            >
              <div className="w-16 h-16 rounded-full bg-slate-50 border-4 border-white shadow-lg flex items-center justify-center text-xl font-bold font-heading text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300 mb-6">
                {step.number}
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">{step.title}</h4>
              <p className="text-slate-600 text-sm">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
