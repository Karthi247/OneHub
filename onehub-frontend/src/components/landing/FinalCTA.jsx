import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const FinalCTA = () => {
  const { user } = useAuth();

  return (
    <section className="landing-section landing-section-border-top">
      <div className="landing-container">
        <div className="landing-final-cta">
          <span className="landing-eyebrow" style={{ marginBottom: '14px' }}>
            GET STARTED TODAY
          </span>
          <h2 className="landing-cta-title">
            Bring your digital world into focus.
          </h2>
          <p className="landing-cta-desc">
            Start organizing your digital activity with OneHub.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <Link
              to={user ? "/overview" : "/register"}
              className="btn btn-primary"
              style={{ padding: '11px 24px', fontSize: '14px' }}
            >
              <span>{user ? "Open Dashboard" : "Get Started – It's Free"}</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="landing-cta-subtext">
            No complicated setup. Start with the services you use.
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
