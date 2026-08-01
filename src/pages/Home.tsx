import Hero from '../components/Hero';
import Stats from '../components/Stats';
import About from '../components/About';
import Services from '../components/Services';
import Portfolio from '../components/Portfolio';
import Process from '../components/Process';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import CTA from '../components/CTA';
import Contact from '../components/Contact';
import AnimateOnScroll from '../components/AnimateOnScroll';

export default function Home() {
  return (
    <>
      <Hero />
      <AnimateOnScroll><Stats /></AnimateOnScroll>
      <AnimateOnScroll><About /></AnimateOnScroll>
      <AnimateOnScroll><Services /></AnimateOnScroll>
      <AnimateOnScroll><Portfolio /></AnimateOnScroll>
      <AnimateOnScroll><Process /></AnimateOnScroll>
      <AnimateOnScroll><Testimonials /></AnimateOnScroll>
      <AnimateOnScroll><FAQ /></AnimateOnScroll>
      <AnimateOnScroll><CTA /></AnimateOnScroll>
      <AnimateOnScroll><Contact /></AnimateOnScroll>
    </>
  );
}
