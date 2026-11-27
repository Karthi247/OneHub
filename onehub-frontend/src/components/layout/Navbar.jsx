import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Menu,
  Sun,
  Moon,
  Laptop,
  Check,
  Settings,
  LogOut,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export const Navbar = ({ onOpenSidebar, isSidebarCollapsed = true }) => {
  const { user, logout } = useAuth();
  const { themePreference, appliedTheme, setPreference } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const themeRef = useRef(null);
  const profileRef = useRef(null);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click & handle Cmd/Ctrl+K shortcut
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/activities?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const themeOptions = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Laptop },
  ];

  return (
    <header
      className="app-navbar"
      style={{
        height: 'var(--navbar-height)',
        backgroundColor: 'var(--bg-header)',
        borderBottom: '1px solid var(--border-divider)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 22px',
        position: 'sticky',
        top: 0,
        zIndex: 900,
        gap: '16px',
        transition: 'background-color var(--transition-normal), border-color var(--transition-normal)',
      }}
    >
      {/* Left: Mobile Menu Toggle & Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={onOpenSidebar}
          className="btn-ghost btn-icon mobile-toggle"
          style={{ display: 'none' }}
          title="Toggle Navigation Menu"
          aria-label="Toggle Navigation Menu"
        >
          <Menu size={18} />
        </button>

        <div className={`navbar-brand-group ${isSidebarCollapsed ? 'is-collapsed' : ''}`}>
          <div className="brand-mark mobile-brand-mark">
            <span />
          </div>
          <div>
            <div
              style={{
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                lineHeight: 1.15,
              }}
            >
              OneHub
            </div>
            <div className="navbar-tagline" style={{ fontSize: '9.5px', color: 'var(--text-muted)', fontWeight: 500 }}>
              Your digital world, in focus.
            </div>
          </div>
        </div>
      </div>

      {/* Center: Search Bar with ⌘K shortcut */}
      <div className="navbar-search-container">
        <form onSubmit={handleSearchSubmit} style={{ width: '100%', position: 'relative' }}>
          <span className="search-shortcut" aria-hidden="true">
            ⌘ K
          </span>
          <input
            ref={searchInputRef}
            type="text"
            className="form-input navbar-search-input"
            placeholder="Search anything in OneHub..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              paddingLeft: '48px',
              paddingRight: '34px',
              height: '34px',
              fontSize: '12.5px',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-secondary)',
            }}
          />
          <Search
            size={14}
            color="var(--text-muted)"
            style={{
              position: 'absolute',
              right: '11px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
        </form>
      </div>

      {/* Right: Mobile Search Icon, Notification Bell, Theme Toggle, Profile Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {/* Mobile Search Shortcut Button (visible <= 640px) */}
        <button
          type="button"
          onClick={() => navigate('/search')}
          className="btn-ghost btn-icon btn-sm mobile-search-btn"
          style={{ display: 'none' }}
          title="Search OneHub"
          aria-label="Search OneHub"
        >
          <Search size={16} />
        </button>

        {/* Notification Bell */}
        <button
          type="button"
          onClick={() => navigate('/unread')}
          className="btn-ghost btn-icon btn-sm"
          style={{ position: 'relative' }}
          title="View Unread Activities"
          aria-label="View Unread Activities"
        >
          <Bell size={16} />
          <span
            style={{
              position: 'absolute',
              top: '5px',
              right: '5px',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent)',
            }}
          />
        </button>

        {/* Theme Mode Button */}
        <div style={{ position: 'relative' }} ref={themeRef}>
          <button
            type="button"
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="btn-ghost btn-icon btn-sm"
            title={`Theme: ${themePreference} (${appliedTheme} mode)`}
            aria-label="Change theme mode"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
            }}
          >
            {appliedTheme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {themeDropdownOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                width: '140px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-dropdown)',
                padding: '4px',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  padding: '4px 8px',
                  letterSpacing: '0.05em',
                }}
              >
                THEME MODE
              </div>
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPreference(opt.id);
                      setThemeDropdownOpen(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-xs)',
                      fontSize: '12px',
                      color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                      backgroundColor: isSelected ? 'var(--bg-secondary)' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Icon size={14} color={isSelected ? 'var(--accent)' : 'var(--text-muted)'} />
                      <span>{opt.label}</span>
                    </div>
                    {isSelected && <Check size={13} color="var(--accent)" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div style={{ position: 'relative' }} ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="btn-ghost"
            style={{
              padding: '2px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
            }}
            title="User Profile Menu"
            aria-label="User Profile Menu"
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--accent-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '13px',
                color: 'var(--accent)',
              }}
            >
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'K'}
            </div>
          </button>

          {profileDropdownOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 6px)',
                right: 0,
                width: '210px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-dropdown)',
                padding: '8px',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <div style={{ padding: '6px 8px 10px', borderBottom: '1px solid var(--border-divider)', marginBottom: '4px' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.fullName || 'User'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '2px' }}>
                  {user?.email}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileDropdownOpen(false);
                  navigate('/settings');
                }}
                className="btn-ghost"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '7px 8px',
                  borderRadius: 'var(--radius-xs)',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                }}
              >
                <Settings size={14} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                <span>Account Settings</span>
              </button>

              <div style={{ height: '1px', backgroundColor: 'var(--border-divider)', margin: '4px 0' }} />

              <button
                type="button"
                onClick={() => {
                  setProfileDropdownOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="btn-ghost"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '7px 8px',
                  borderRadius: 'var(--radius-xs)',
                  fontSize: '12.5px',
                  fontWeight: 500,
                  color: 'var(--danger)',
                  textAlign: 'left',
                }}
              >
                <LogOut size={14} color="var(--danger)" style={{ flexShrink: 0 }} />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
