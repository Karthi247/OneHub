import React from 'react';
import { Link } from 'react-router-dom';
import { Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Footer = () => {
  const { user } = useAuth();

  return (
    <footer className="landing-footer">
      <div className="landing-container">
        <div className="landing-footer-row">
          <div className="landing-footer-brand">
            <Link to="/" className="landing-brand">
              <div className="landing-logo-box" style={{ width: '24px', height: '24px' }}>
                <Radio size={13} color="#FFFFFF" />
              </div>
              <span className="landing-brand-name" style={{ fontSize: '14.5px' }}>
                OneHub
              </span>
            </Link>
            <p className="landing-footer-desc">
              Your digital world, in focus.
            </p>
          </div>

          <ul className="landing-footer-links">
            <li><a href="#product">Product</a></li>
            <li><a href="#about">About</a></li>
            <li>
              <Link to={user ? '/overview' : '/login'}>
                {user ? 'Dashboard' : 'Login'}
              </Link>
            </li>
            <li><Link to="/settings">Privacy</Link></li>
            <li><Link to="/settings">Terms</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
