import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Layers,
  Calendar,
  FolderOpen,
  Code2,
  Link2,
  Activity,
  BarChart2,
  Settings,
  X,
  Star,
  Globe,
  Share2,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose, isCollapsed = false, onToggleCollapse }) => {
  const mainItems = [
    { to: '/overview', label: 'Home', icon: Home },
    { to: '/activities', label: 'My Work', icon: Layers },
    { to: '/calendar', label: 'Calendar', icon: Calendar },
    { to: '/category/files', label: 'Files', icon: FolderOpen },
    { to: '/developer', label: 'Developer', icon: Code2 },
    { to: '/integrations', label: 'Integrations', icon: Link2 },
  ];

  const reportItems = [
    { to: '/unread', label: 'Activity Stream', icon: Activity },
    { to: '/important', label: 'Activity Insights', icon: BarChart2 },
  ];

  const collapsedItems = [
    { to: '/overview', label: 'Home', icon: Home },
    { to: '/activities', label: 'My Work', icon: Layers },
    { to: '/important', label: 'Saved & Insights', icon: Star },
    { to: '/developer', label: 'Developer', icon: Code2 },
    { to: '/calendar', label: 'Calendar', icon: Calendar },
    { to: '/category/web', label: 'Web', icon: Globe },
    { to: '/category/social', label: 'Social', icon: Share2 },
    { to: '/category/files', label: 'Files', icon: FolderOpen },
  ];

  const showExpanded = !isCollapsed || isOpen;
  const sidebarWidth = showExpanded ? 'var(--sidebar-width)' : 'var(--sidebar-collapsed-width)';

  const renderNavLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to + item.label}
        to={item.to}
        onClick={() => onClose && onClose()}
        title={!showExpanded ? item.label : undefined}
        style={({ isActive }) => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: !showExpanded ? 'center' : 'flex-start',
          gap: '11px',
          padding: !showExpanded ? '10px 0' : '8px 12px',
          borderRadius: '10px',
          fontSize: '13.5px',
          fontWeight: isActive ? 600 : 500,
          color: isActive ? 'var(--accent)' : 'var(--text-primary)',
          backgroundColor: isActive ? 'var(--accent-subtle)' : 'transparent',
          transition: 'background-color var(--transition-fast), color var(--transition-fast)',
          lineHeight: 1.3,
        })}
      >
        {({ isActive }) => (
          <>
            <Icon
              size={17}
              color={isActive ? 'var(--accent)' : 'var(--text-primary)'}
              style={{ flexShrink: 0, opacity: isActive ? 1 : 0.8 }}
            />
            {showExpanded && (
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.label}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <>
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
          borderRight: '1px solid var(--border-divider)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 999,
          transition: 'width var(--transition-normal), transform var(--transition-normal), background-color var(--transition-normal)',
          overflow: 'hidden',
        }}
        className={`app-sidebar ${isOpen ? 'sidebar-open' : ''}`}
      >
        {/* Brand Header */}
        <div
          style={{
            height: 'var(--navbar-height)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: !showExpanded ? 'center' : 'space-between',
            padding: !showExpanded ? '0 10px' : '0 16px',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={() => !showExpanded && onToggleCollapse && onToggleCollapse()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              minWidth: 0,
              cursor: !showExpanded ? 'pointer' : 'default',
              textAlign: 'left',
            }}
            title={!showExpanded ? 'Expand sidebar' : 'OneHub'}
          >
            <div className="brand-mark">
              <span />
            </div>

            {showExpanded && (
              <div style={{ minWidth: 0 }}>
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
                <div
                  style={{
                    fontSize: '9.5px',
                    color: 'var(--text-muted)',
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  Your digital world, in focus.
                </div>
              </div>
            )}
          </button>

          {showExpanded && (
            <button
              type="button"
              onClick={() => {
                if (window.matchMedia('(max-width: 1024px)').matches && onClose) {
                  onClose();
                } else if (onToggleCollapse) {
                  onToggleCollapse();
                }
              }}
              className="btn-ghost btn-icon btn-sm"
              style={{ color: 'var(--text-primary)' }}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: !showExpanded ? '10px 10px' : '12px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: !showExpanded ? '4px' : '18px',
          }}
        >
          {!showExpanded ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {collapsedItems.map(renderNavLink)}
            </div>
          ) : (
            <>
              <div>
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    color: 'var(--text-muted)',
                    padding: '0 12px 8px',
                    textTransform: 'uppercase',
                  }}
                >
                  MAIN
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  {mainItems.map(renderNavLink)}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                    color: 'var(--text-muted)',
                    padding: '0 12px 8px',
                    textTransform: 'uppercase',
                  }}
                >
                  REPORTS
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  {reportItems.map(renderNavLink)}
                </div>
              </div>
            </>
          )}
        </nav>

        {/* Bottom Settings Link */}
        <div
          style={{
            padding: !showExpanded ? '12px 10px' : '12px 12px 16px',
            borderTop: '1px solid var(--border-divider)',
            flexShrink: 0,
          }}
        >
          {renderNavLink({ to: '/settings', label: 'Settings', icon: Settings })}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
