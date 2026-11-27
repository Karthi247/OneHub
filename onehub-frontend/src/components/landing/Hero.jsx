import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Hero = () => {
  const { user } = useAuth();

  return (
    <section id="home" className="landing-hero">
      <div className="landing-container">
        <div className="landing-hero-inner">
          <div className="landing-tagline-pill">
            <span className="landing-tagline-dot" />
            <span>Your digital world, in focus.</span>
          </div>

          <h1 className="landing-hero-title">
            Everything important.
            <br />
            One place.
          </h1>

          <p className="landing-hero-desc">
            Bring your digital updates together in one calm, organized workspace. Spend less time switching between apps and more time on what matters.
          </p>

          <div className="landing-hero-ctas">
            <Link
              to={user ? '/overview' : '/register'}
              className="lp-btn lp-btn-primary lp-btn-lg"
            >
              <span>{user ? 'Open Dashboard' : "Get Started — It's Free"}</span>
              <ArrowRight size={15} />
            </Link>

            <a href="#product" className="lp-btn lp-btn-secondary lp-btn-lg">
              <span>Explore OneHub</span>
            </a>
          </div>

          <p className="landing-hero-subtext">
            No credit card required. Connect your services in seconds.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
