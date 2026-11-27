import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const FinalCTA = () => {
  const { user } = useAuth();

  return (
    <section className="landing-cta-section">
      <div className="landing-container">
        <div className="landing-cta-inner">
          <h2 className="landing-cta-title">
            Bring your digital world into focus.
          </h2>
          <p className="landing-cta-desc">
            Create your OneHub workspace in seconds and keep every important update in one calm place.
          </p>

          <Link
            to={user ? '/overview' : '/register'}
            className="lp-btn lp-btn-primary lp-btn-lg"
          >
            <span>{user ? 'Open Dashboard' : "Get Started — It's Free"}</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
