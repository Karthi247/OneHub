import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  House,
  Layers,
  Star,
  BellRing,
  Calendar,
  Code2,
  FolderOpen,
  Boxes,
  Settings,
  Mail,
  ShoppingBag,
  Globe,
  Share2,
  X,
  Menu,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose, isCollapsed = false, onToggleCollapse }) => {
  const [isNarrow, setIsNarrow] = useState(() => window.matchMedia('(max-width: 1024px)').matches);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1024px)');
    const update = () => setIsNarrow(query.matches);
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  const collapsed = isCollapsed && !isNarrow;

  const navSections = [
    {
      title: 'CORE',
      items: [
        { to: '/overview', label: 'Overview', icon: House },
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
      ],
    },
  ];

  const sidebarWidth = collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)';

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
        {/* Brand / Logo Header */}
        <div
          style={{
            height: 'var(--navbar-height)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            padding: collapsed ? '0 12px' : '0 16px',
            borderBottom: '1px solid var(--border-divider)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
            {collapsed ? (
              <button
                onClick={onToggleCollapse}
                className="sidebar-collapse-button"
                style={{ padding: '6px', borderRadius: 'var(--radius-xs)' }}
                title="Expand navigation"
                aria-label="Expand navigation"
              >
                <Menu size={18} />
              </button>
            ) : (
              <div className="brand-mark" aria-hidden="true"><span /></div>
            )}

            {!collapsed && (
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
                    fontSize: '10px',
                    color: 'var(--text-muted)',
                    letterSpacing: '0.02em',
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
          </div>

          {/* Desktop collapse toggle / Mobile close */}
          {!collapsed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {onToggleCollapse && (
                <button
                  onClick={onToggleCollapse}
                  className="sidebar-collapse-button"
                  title="Collapse sidebar"
                  aria-label="Collapse sidebar"
                >
                  <X size={17} />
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
                title="Close menu"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>
          )}

        </div>

        {/* Navigation Sections */}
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
              {!collapsed && (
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
                      onClick={(event) => {
                        onClose?.();
                      }}
                      title={collapsed ? item.label : undefined}
                      style={({ isActive }) => ({
                        '--sidebar-item-active': isActive && !['Activity Insights', 'My Work'].includes(item.label),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        gap: '10px',
                        padding: collapsed ? '8px 0' : '7px 10px',
                        borderRadius: 'var(--radius-xs)',
                        fontSize: '12.5px',
                        fontWeight: isActive && !['Activity Insights', 'My Work'].includes(item.label) ? 600 : 400,
                        color: isActive && !['Activity Insights', 'My Work'].includes(item.label) ? 'var(--accent)' : 'var(--text-secondary)',
                        backgroundColor: isActive && !['Activity Insights', 'My Work'].includes(item.label) ? 'var(--bg-active-nav)' : 'transparent',
                        borderLeft: '3px solid transparent',
                        transition: 'background-color var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast)',
                        lineHeight: 1.3,
                      })}
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={16}
                            color={isActive && !['Activity Insights', 'My Work'].includes(item.label) ? 'var(--accent)' : 'currentColor'}
                            style={{ flexShrink: 0 }}
                          />
                          {!collapsed && (
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {item.label}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-settings">
          <NavLink to="/settings" onClick={onClose} title={collapsed ? 'Settings' : undefined}>
            <Settings size={17} />{!collapsed && <span>Settings</span>}
          </NavLink>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
