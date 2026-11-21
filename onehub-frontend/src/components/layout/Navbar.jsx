import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Menu,
  Plus,
  Sun,
  Moon,
  Laptop,
  Check,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export const Navbar = ({ onOpenSidebar, onOpenCreateModal }) => {
  const { user, logout } = useAuth();
  const { themePreference, appliedTheme, setPreference } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const themeRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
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
      style={{
        height: 'var(--navbar-height)',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-divider)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 900,
        transition: 'background-color var(--transition-normal), border-color var(--transition-normal)',
      }}
    >
      {/* Left side: Mobile Toggle & Global Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, maxWidth: '480px' }}>
        <button
          onClick={onOpenSidebar}
          className="btn-ghost btn-icon mobile-toggle"
          style={{ display: 'none' }}
          title="Toggle Navigation Menu"
        >
          <Menu size={18} />
        </button>

        <form onSubmit={handleSearchSubmit} style={{ width: '100%', position: 'relative' }}>
          <Search
            size={14}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Search activities, commits, emails..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              paddingLeft: '32px',
              paddingRight: '12px',
              height: '34px',
              fontSize: '12.5px',
            }}
          />
        </form>
      </div>

      {/* Right side: Actions, Theme Mode Button, Notifications, User */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Quick Add Custom Activity */}
        {onOpenCreateModal && (
          <button
            onClick={onOpenCreateModal}
            className="btn btn-primary btn-sm"
          >
            <Plus size={14} />
            <span>New Activity</span>
          </button>
        )}

        {/* Theme Mode Changing Button */}
        <div style={{ position: 'relative' }} ref={themeRef}>
          <button
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="btn-ghost btn-icon"
            title={`Current theme: ${themePreference} (${appliedTheme} mode)`}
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
                borderRadius: 'var(--radius-md)',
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
                  fontSize: '10.5px',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                  padding: '4px 8px',
                  letterSpacing: '0.04em',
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

        {/* Notification Bell */}
        <button
          onClick={() => navigate('/unread')}
          className="btn-ghost btn-icon"
          style={{ position: 'relative' }}
          title="View Unread Activities"
          aria-label="View Unread Activities"
        >
          <Bell size={16} />
          <span
            style={{
              position: 'absolute',
              top: '7px',
              right: '7px',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent)',
            }}
          />
        </button>

        {/* User Profile Dropdown */}
        <div style={{ position: 'relative' }} ref={profileRef}>
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="btn-ghost"
            style={{
              padding: '2px',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            title="User Profile Menu"
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '11.5px',
                color: 'var(--accent)',
              }}
            >
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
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
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-dropdown)',
                padding: '8px',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              {/* User Info Header */}
              <div style={{ padding: '6px 8px 10px', borderBottom: '1px solid var(--border-divider)', marginBottom: '4px' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.fullName || 'User'}
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '2px' }}>
                  {user?.email}
                </div>
              </div>

              {/* Account Settings Option with properly aligned icon */}
              <button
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
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '13px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  textAlign: 'left',
                }}
              >
                <Settings size={15} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
                <span>Account Settings</span>
              </button>

              <div style={{ height: '1px', backgroundColor: 'var(--border-divider)', margin: '4px 0' }} />

              {/* Logout Option */}
              <button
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
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '13px',
                  fontWeight: 500,
                  color: 'var(--danger)',
                  textAlign: 'left',
                }}
              >
                <LogOut size={15} color="var(--danger)" style={{ flexShrink: 0 }} />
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
