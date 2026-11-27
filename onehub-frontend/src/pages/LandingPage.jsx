import React, { useEffect } from 'react';
import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import ProductPreview from '../components/landing/ProductPreview';
import CoreBenefits from '../components/landing/CoreBenefits';
import FinalCTA from '../components/landing/FinalCTA';
import Footer from '../components/landing/Footer';

export const LandingPage = () => {
  useEffect(() => {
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
        <ProductPreview />
        <CoreBenefits />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
