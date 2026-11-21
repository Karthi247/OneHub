import React from 'react';
import { Link } from 'react-router-dom';
import { Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Footer = () => {
  const { user } = useAuth();

  return (
    <footer className="landing-footer">
      <div className="landing-container">
        <div className="landing-footer-grid">
          {/* Brand Col */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '12px' }}>
              <div className="landing-logo-box" style={{ width: '26px', height: '26px' }}>
                <Radio size={14} color="#FFFFFF" />
              </div>
              <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                OneHub
              </span>
            </div>
            <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '6px' }}>
              Your digital world, in focus.
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.55, maxWidth: '280px' }}>
              Centralized digital activity workspace bringing updates from your developer tools, communication, and web services together.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <div className="landing-footer-col-title">Navigation</div>
            <ul className="landing-footer-links">
              <li><a href="#home">Home</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#integrations">Integrations</a></li>
              <li><a href="#about">About</a></li>
              <li>
                <Link to={user ? "/overview" : "/login"}>
                  {user ? "Dashboard" : "Login"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Product */}
          <div>
            <div className="landing-footer-col-title">Product</div>
            <ul className="landing-footer-links">
              <li><Link to="/overview">Overview</Link></li>
              <li><Link to="/activities">All Activity</Link></li>
              <li><Link to="/integrations">Integrations</Link></li>
              <li><Link to="/settings">Settings</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <div className="landing-footer-col-title">Legal & Trust</div>
            <ul className="landing-footer-links">
              <li><Link to="/settings">Privacy Principles</Link></li>
              <li><Link to="/settings">Data Rights & Export</Link></li>
              <li><span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Terms of Service</span></li>
            </ul>
          </div>
        </div>

        <div className="landing-footer-bottom">
          <div>© {new Date().getFullYear()} OneHub. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>AES-256 Encrypted</span>
            <span>Zero Third-Party Trackers</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
