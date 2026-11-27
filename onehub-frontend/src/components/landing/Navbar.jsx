import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Radio, Menu, X, ArrowRight } from 'lucide-react';
import ThemeToggle from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const navLinks = [
    { href: '#product', label: 'Product' },
    { href: '#about', label: 'About' },
  ];

  return (
    <nav className="landing-navbar">
      <div className="landing-container landing-nav-content">
        {/* Brand */}
        <Link to="/" className="landing-brand">
          <div className="landing-logo-box">
            <Radio size={15} color="#FFFFFF" />
          </div>
          <span className="landing-brand-name">OneHub</span>
        </Link>

        {/* Minimal Navigation */}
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
            <Link to="/overview" className="lp-btn lp-btn-primary">
              <span>Dashboard</span>
              <ArrowRight size={13} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="lp-btn lp-btn-ghost">
                Login
              </Link>
              <Link to="/register" className="lp-btn lp-btn-primary">
                <span>Get Started</span>
              </Link>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn-ghost btn-icon mobile-only"
            style={{ display: 'none' }}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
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
              className="lp-mobile-link"
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <div style={{ height: '1px', backgroundColor: 'var(--lp-border)', margin: '6px 0' }} />
          {user ? (
            <Link to="/overview" className="lp-btn lp-btn-primary lp-btn-lg" onClick={() => setMobileMenuOpen(false)}>
              Go to Dashboard
            </Link>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link to="/login" className="lp-btn lp-btn-secondary lp-btn-lg" onClick={() => setMobileMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="lp-btn lp-btn-primary lp-btn-lg" onClick={() => setMobileMenuOpen(false)}>
                Get Started — It&apos;s Free
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
