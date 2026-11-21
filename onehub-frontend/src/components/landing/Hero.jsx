import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import ProductPreview from './ProductPreview';
import { useAuth } from '../../context/AuthContext';

export const Hero = () => {
  const { user } = useAuth();

  return (
    <section id="home" className="landing-hero">
      <div className="landing-container">
        <div className="landing-hero-grid">
          {/* Left Column */}
          <div className="landing-hero-left">
            <span className="landing-eyebrow">
              YOUR DIGITAL WORLD, CONNECTED
            </span>

            <h1 className="landing-hero-title">
              Everything important.<br />
              One place.
            </h1>

            <p className="landing-hero-desc">
              Your digital life is spread across countless apps. OneHub brings your supported updates together into one organized workspace, so you can spend less time switching and more time focusing.
            </p>

            <div className="landing-hero-ctas">
              <Link to={user ? "/overview" : "/register"} className="btn btn-primary" style={{ padding: '10px 20px', fontSize: '14px' }}>
                <span>{user ? "Open Dashboard" : "Get Started – It's Free"}</span>
                <ArrowRight size={15} />
              </Link>

              <a href="#features" className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '14px' }}>
                <span>Explore OneHub</span>
              </a>
            </div>

            <div className="landing-hero-subtext">
              <CheckCircle2 size={13} color="var(--teal)" />
              <span>One workspace. More clarity. Less switching.</span>
            </div>
          </div>

          {/* Right Column: Realistic Product Preview */}
          <div>
            <ProductPreview />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
