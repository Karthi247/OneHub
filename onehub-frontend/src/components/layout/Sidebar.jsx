import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Star,
  BellRing,
  Mail,
  Calendar,
  Code2,
  ShoppingBag,
  Globe,
  Share2,
  FolderOpen,
  Boxes,
  Settings,
  LogOut,
  X,
  Radio,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, onClose, isCollapsed = false, onToggleCollapse }) => {
  const { user, logout, isDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navSections = [
    {
      title: 'CORE',
      items: [
        { to: '/overview', label: 'Overview', icon: LayoutDashboard },
        { to: '/activities', label: 'All Activity', icon: Layers },
        { to: '/important', label: 'Important', icon: Star },
        { to: '/unread', label: 'Unread', icon: BellRing },
      ],
    },
    {
      title: 'CHANNELS',
      items: [
        { to: '/category/communication', label: 'Communication', icon: Mail },
        { to: '/category/calendar', label: 'Calendar', icon: Calendar },
        { to: '/category/developer', label: 'Developer', icon: Code2 },
        { to: '/category/shopping', label: 'Shopping', icon: ShoppingBag },
        { to: '/category/web', label: 'Web', icon: Globe },
        { to: '/category/social', label: 'Social', icon: Share2 },
        { to: '/category/files', label: 'Files', icon: FolderOpen },
      ],
    },
    {
      title: 'SYSTEM',
      items: [
        { to: '/integrations', label: 'Integrations', icon: Boxes },
        { to: '/settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const sidebarWidth = isCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)';

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--overlay-bg)',
            backdropFilter: 'blur(3px)',
            zIndex: 998,
          }}
        />
      )}

      <aside
        style={{
          width: sidebarWidth,
          backgroundColor: 'var(--bg-sidebar)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 999,
          transform: isOpen ? 'translateX(0)' : 'none',
          transition: 'width var(--transition-normal), transform var(--transition-normal), background-color var(--transition-normal)',
          overflow: 'hidden',
        }}
        className={isOpen ? 'sidebar-open' : ''}
      >
        {/* Brand / Logo */}
        <div
          style={{
            height: 'var(--navbar-height)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'space-between',
            padding: isCollapsed ? '0 12px' : '0 16px',
            borderBottom: '1px solid var(--border-divider)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, var(--accent) 0%, var(--teal) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Radio size={16} color="#FFFFFF" />
            </div>
            {!isCollapsed && (
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', lineHeight: 1.2 }}>
                  OneHub
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.04em', fontWeight: 500 }}>
                  Your digital world, in focus.
                </div>
              </div>
            )}
          </div>

          {/* Desktop collapse toggle / Mobile close */}
          {!isCollapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {onToggleCollapse && (
                <button
                  onClick={onToggleCollapse}
                  className="btn-ghost btn-sm"
                  style={{ padding: '4px', borderRadius: 'var(--radius-xs)', color: 'var(--text-muted)' }}
                  title="Collapse sidebar"
                >
                  <ChevronLeft size={16} />
                </button>
              )}
              <button
                onClick={onClose}
                className="btn-ghost mobile-only"
                style={{
                  display: 'none',
                  padding: '4px',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                }}
              >
                <X size={18} />
              </button>
            </div>
          )}

          {isCollapsed && onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="btn-ghost btn-sm"
              style={{ padding: '4px', borderRadius: 'var(--radius-xs)', color: 'var(--text-muted)' }}
              title="Expand sidebar"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Demo Mode Pill */}
        {isDemoMode && !isCollapsed && (
          <div
            style={{
              margin: '10px 14px 2px',
              padding: '5px 10px',
              borderRadius: 'var(--radius-xs)',
              background: 'var(--amber-subtle)',
              border: '1px solid var(--amber)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              color: 'var(--amber)',
              fontWeight: 500,
            }}
          >
            <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--amber)' }} />
            Demo Mode Active
          </div>
        )}

        {/* Navigation Links grouped by Venture-style sections */}
        <nav
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {navSections.map((section) => (
            <div key={section.title}>
              {!isCollapsed && (
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    color: 'var(--text-muted)',
                    padding: '4px 10px 6px',
                  }}
                >
                  {section.title}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => onClose && onClose()}
                      title={isCollapsed ? item.label : undefined}
                      style={({ isActive }) => ({
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCollapsed ? 'center' : 'flex-start',
                        gap: '10px',
                        padding: isCollapsed ? '8px 0' : '7px 10px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '13px',
                        fontWeight: isActive ? 500 : 400,
                        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                        backgroundColor: isActive ? 'var(--bg-active-nav)' : 'transparent',
                        transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                        lineHeight: 1.3,
                      })}
                    >
                      <Icon size={16} style={{ flexShrink: 0, opacity: 0.9 }} />
                      {!isCollapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer with Profile & Logout */}
        <div
          style={{
            padding: isCollapsed ? '10px 6px' : '12px 14px',
            borderTop: '1px solid var(--border-divider)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            backgroundColor: 'var(--bg-sidebar)',
            flexShrink: 0,
          }}
        >
          {user && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '9px',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
              }}
              title={isCollapsed ? user.fullName : undefined}
            >
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: '12px',
                  color: 'var(--accent)',
                  flexShrink: 0,
                }}
              >
                {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
              </div>
              {!isCollapsed && (
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.fullName}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.email}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleLogout}
            className="btn btn-secondary btn-sm"
            style={{
              width: '100%',
              justifyContent: isCollapsed ? 'center' : 'flex-start',
              padding: isCollapsed ? '6px' : '6px 10px',
            }}
            title="Logout from OneHub"
          >
            <LogOut size={13} />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
