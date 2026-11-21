import React, { useEffect } from 'react';
import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import ValueProposition from '../components/landing/ValueProposition';
import ProductShowcase from '../components/landing/ProductShowcase';
import Integrations from '../components/landing/Integrations';
import HowItWorks from '../components/landing/HowItWorks';
import PrivacySection from '../components/landing/PrivacySection';
import FinalCTA from '../components/landing/FinalCTA';
import Footer from '../components/landing/Footer';

export const LandingPage = () => {
  useEffect(() => {
    // Scroll to anchor if present in URL
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  return (
    <div className="landing-page">
      <Navbar />
      <main>
        <Hero />
        <ValueProposition />
        <ProductShowcase />
        <Integrations />
        <HowItWorks />
        <PrivacySection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
