import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface HeroContent {
  badge: string;
  heading: string;
  subheading: string;
  ctaQuote: string;
  ctaProjects: string;
  bgImage: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface AboutContent {
  heading: string;
  text1: string;
  text2: string;
  image: string;
  satisfaction: string;
  satisfactionLabel?: string;
}

export interface ContactContent {
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  location: string;
  review: string;
  image: string;
}

export interface FAQItem {
  id: string;
  q: string;
  a: string;
}

export interface LogoContent {
  url: string;
  altText: string;
  height: number;
  textSize?: number;
  displayMode: 'both' | 'logoOnly' | 'textOnly';
}

export interface SEOContent {
  companyName: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
}

export interface SiteContent {
  logo: LogoContent;
  hero: HeroContent;
  stats: StatItem[];
  about: AboutContent;
  contact: ContactContent;
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  faqs: FAQItem[];
  seo: SEOContent;
}

const defaultContent: SiteContent = {
  logo: {
    url: "",
    altText: "Natas & U POP Int'l Ltd",
    height: 40,
    textSize: 22,
    displayMode: "both"
  },
  hero: {
    badge: "Premium POP Ceiling Designers in Nigeria",
    heading: "Transforming Ceilings Into Masterpieces",
    subheading: "Where quality craftsmanship meets modern interior design. We create stunning POP ceilings that elevate every space—from luxury homes to grand commercial projects across Nigeria.",
    ctaQuote: "Request a Quote",
    ctaProjects: "View Our Projects",
    bgImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2000&auto=format&fit=crop"
  },
  stats: [
    { value: "500+", label: "Completed Projects" },
    { value: "10+", label: "Years Experience" },
    { value: "300+", label: "Happy Clients" },
    { value: "36", label: "States Covered" }
  ],
  about: {
    heading: "About Natas & U POP Int'l Ltd.",
    text1: "At Natas & U POP Int'l Ltd., we specialize in designing, producing, installing, and finishing premium POP ceilings and decorative plaster features for residential, commercial, and industrial buildings across Nigeria.",
    text2: "Our team combines creativity, precision craftsmanship, and quality materials to deliver ceilings that are elegant, durable, and built to impress.",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1200&auto=format&fit=crop",
    satisfaction: "100%",
    satisfactionLabel: "Client Satisfaction"
  },
  contact: {
    address: "123 Ceiling Avenue, Victoria Island, Lagos, Nigeria",
    phone: "+234 806 720 9329",
    whatsapp: "08067209329",
    email: "info@natasandupop.com",
    hours: "Monday - Saturday: 8:00 AM - 6:00 PM"
  },
  services: [
    { id: "1", title: "POP Ceiling Design", description: "Custom luxury ceiling concepts tailored to match your interior architecture." },
    { id: "2", title: "POP Installation", description: "Professional and structurally sound installation by experienced craftsmen." },
    { id: "3", title: "Luxury Finishing", description: "Flawless finishing with attention to detail and premium painting." },
    { id: "4", title: "Wall Mouldings", description: "Elegant wall paneling, cornices, and decorative trims for a classic look." },
    { id: "5", title: "Commercial Projects", description: "Large scale ceiling solutions for hotels, offices, and event centers." },
    { id: "6", title: "Residential Projects", description: "Transforming homes with bespoke plaster of Paris ceiling features." }
  ],
  testimonials: [
    {
      id: "1",
      name: "Adekunle Gold",
      location: "Lagos",
      review: "Natas & U transformed my living room completely. The attention to detail and professionalism shown by the team was outstanding.",
      image: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=150&h=150&fit=crop&crop=faces"
    },
    {
      id: "2",
      name: "Sarah Johnson",
      location: "Abuja",
      review: "We hired them for our new hotel lobby. The decorative plaster work is a masterpiece. Highly recommended for commercial projects.",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=faces"
    },
    {
      id: "3",
      name: "Emmanuel Obi",
      location: "Port Harcourt",
      review: "Clean finish, affordable pricing, and they delivered exactly on schedule. The curved ceiling design in my master bedroom is perfect.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces"
    }
  ],
  faqs: [
    {
      id: "1",
      q: "How long does installation take?",
      a: "Installation time varies depending on the size and complexity of the design. A standard residential room takes 2-3 days, while larger commercial projects can take weeks."
    },
    {
      id: "2",
      q: "Do you work outside Lagos?",
      a: "Yes, we handle projects nationwide across all 36 states in Nigeria."
    },
    {
      id: "3",
      q: "Do you offer free inspection?",
      a: "Yes, we provide free initial site inspection and consultation within major cities."
    },
    {
      id: "4",
      q: "Can you customize designs?",
      a: "Absolutely. We specialize in bespoke ceiling concepts and can bring any architectural vision to life."
    },
    {
      id: "5",
      q: "Do you renovate old ceilings?",
      a: "Yes, we offer complete ceiling renovation, repair, and modern remodeling services."
    }
  ],
  seo: {
    companyName: "Natas & U POP Int'l Ltd.",
    metaTitle: "Natas & U POP Int'l Ltd - Premium POP Ceiling Designers in Nigeria",
    metaDescription: "Leading POP ceiling design and installation company in Nigeria. Quality craftsmanship for residential and commercial spaces.",
    keywords: "POP Ceiling, Ceiling Design Nigeria, Interior Finishing, Wall Mouldings, Lagos POP Contractor"
  }
};

interface ContentContextType {
  content: SiteContent;
  refreshContent: () => Promise<void>;
  updateSection: (section: string, data: any) => Promise<boolean>;
  loading: boolean;
}

const ContentContext = createContext<ContentContextType>({
  content: defaultContent,
  refreshContent: async () => {},
  updateSection: async () => false,
  loading: false,
});

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchContent = async () => {
    try {
      const res = await fetch('/api/content');
      if (res.ok) {
        const data = await res.json();
        if (data && Object.keys(data).length > 0) {
          setContent(prev => ({
            logo: { ...prev.logo, ...(data.logo || {}) },
            hero: { ...prev.hero, ...(data.hero || {}) },
            stats: data.stats || prev.stats,
            about: { ...prev.about, ...(data.about || {}) },
            contact: { ...prev.contact, ...(data.contact || {}) },
            services: data.services || prev.services,
            testimonials: data.testimonials || prev.testimonials,
            faqs: data.faqs || prev.faqs,
            seo: { ...prev.seo, ...(data.seo || {}) }
          }));
        }
      }
    } catch (err) {
      console.log('Failed to load site content', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const updateSection = async (section: string, data: any) => {
    try {
      const res = await fetch(`/api/content/${section}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        await fetchContent();
        return true;
      }
    } catch (err) {
      console.log(`Failed to update ${section}`, err);
    }
    return false;
  };

  return (
    <ContentContext.Provider value={{ content, refreshContent: fetchContent, updateSection, loading }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
