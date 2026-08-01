import { Link } from 'react-router-dom';

export default function CTA() {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-primary"></div>
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=2000&auto=format&fit=crop')] opacity-10 mix-blend-overlay bg-cover bg-center"></div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <h2 className="text-4xl md:text-5xl font-bold font-heading text-white leading-tight mb-6">
          Ready to Transform Your Ceiling?
        </h2>
        <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
          Request Your Free Consultation Today and let our experts design the perfect ceiling for your space.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/contact" className="inline-flex justify-center items-center px-8 py-4 rounded-full bg-secondary text-white font-medium hover:bg-red-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
            Contact Us Now
          </Link>
          <a href="https://wa.me/2348000000000" target="_blank" rel="noreferrer" className="inline-flex justify-center items-center px-8 py-4 rounded-full bg-[#25D366] text-white font-medium hover:bg-[#1ebd5b] transition-all shadow-lg hover:shadow-xl hover:-translate-y-1">
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
