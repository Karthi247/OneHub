import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Radio, Menu, X, ArrowRight } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const navLinks = [
    { href: '#home', label: 'Home' },
    { href: '#features', label: 'Features' },
    { href: '#integrations', label: 'Integrations' },
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#about', label: 'About' },
  ];

  return (
    <nav className="landing-navbar">
      <div className="landing-container landing-nav-content">
        {/* Brand */}
        <Link to="/" className="landing-brand">
          <div className="landing-logo-box">
            <Radio size={18} color="#FFFFFF" />
          </div>
          <span className="landing-brand-name">OneHub</span>
        </Link>

        {/* Center Links */}
        <ul className="landing-nav-links">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>

        {/* Right Actions */}
        <div className="landing-nav-actions">
          <ThemeToggle />

          {user ? (
            <Link to="/overview" className="btn btn-primary btn-sm">
              <span>Go to Dashboard</span>
              <ArrowRight size={13} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm" style={{ fontWeight: 500 }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <span>Get Started</span>
              </Link>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn-ghost btn-icon mobile-only"
            style={{ display: 'none' }}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="landing-mobile-menu">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '8px 0' }} />
          {user ? (
            <Link to="/overview" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>
              Go to Dashboard
            </Link>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link to="/login" className="btn btn-secondary" onClick={() => setMobileMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>
                Get Started – Free
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
