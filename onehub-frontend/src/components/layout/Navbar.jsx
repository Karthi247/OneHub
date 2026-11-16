import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Menu,
  Sun,
  Moon,
  Plus,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar = ({ onOpenSidebar, onOpenCreateModal }) => {
  const { user, isDemoMode, setIsDemoMode } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState('dark');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/activities?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  return (
    <header
      style={{
        height: 'var(--navbar-height)',
        backgroundColor: 'var(--bg-main)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 28px',
        position: 'sticky',
        top: 0,
        zIndex: 900,
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Left side: Mobile Toggle & Global Search */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, maxWidth: '540px' }}>
        <button
          onClick={onOpenSidebar}
          className="btn-ghost btn-icon mobile-toggle"
          style={{ display: 'none' }}
          title="Toggle Navigation Menu"
        >
          <Menu size={20} />
        </button>

        <form onSubmit={handleSearchSubmit} style={{ width: '100%', position: 'relative' }}>
          <Search
            size={16}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Search activities, commits, emails, calendar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              paddingLeft: '38px',
              paddingRight: '14px',
              height: '38px',
              fontSize: '13.5px',
              borderRadius: 'var(--radius-sm)',
            }}
          />
        </form>
      </div>

      {/* Right side: Actions, Theme, Notifications, User */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Quick Add Custom Activity */}
        {onOpenCreateModal && (
          <button
            onClick={onOpenCreateModal}
            className="btn btn-primary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={15} />
            <span>New Activity</span>
          </button>
        )}

        {/* Demo Mode Toggle Button */}
        <button
          onClick={() => setIsDemoMode(!isDemoMode)}
          className={`btn btn-sm ${isDemoMode ? 'btn-secondary' : 'btn-ghost'}`}
          title="Toggle Sample Data Demo Mode"
          style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Sparkles size={14} color={isDemoMode ? 'var(--warning)' : 'var(--text-muted)'} />
          <span>{isDemoMode ? 'Demo Mode' : 'Live Data'}</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="btn-ghost btn-icon"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification Bell */}
        <button
          onClick={() => navigate('/unread')}
          className="btn-ghost btn-icon"
          style={{ position: 'relative' }}
          title="View Unread Activities"
        >
          <Bell size={18} />
          <span
            style={{
              position: 'absolute',
              top: '7px',
              right: '7px',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent)',
              boxShadow: '0 0 6px var(--accent-glow)',
            }}
          />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
