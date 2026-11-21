import React from 'react';
import {
  Layers,
  Star,
  BellRing,
  Code2,
  Mail,
  Calendar,
  Globe,
  CheckCircle2,
  Search,
  Check,
} from 'lucide-react';

export const ProductPreview = () => {
  return (
    <div className="landing-preview-window">
      {/* Top window bar */}
      <div className="landing-window-header">
        <div className="landing-window-dots">
          <div className="landing-dot" style={{ backgroundColor: '#EF4444' }} />
          <div className="landing-dot" style={{ backgroundColor: '#F59E0B' }} />
          <div className="landing-dot" style={{ backgroundColor: '#10B981' }} />
        </div>
        <div className="landing-window-title">OneHub Dashboard — Overview</div>
        <div style={{ width: '38px' }} />
      </div>

      {/* Internal Realistic UI Preview */}
      <div style={{ display: 'flex', minHeight: '380px' }}>
        {/* Compact Miniature Sidebar */}
        <div
          style={{
            width: '140px',
            backgroundColor: 'var(--bg-sidebar)',
            borderRight: '1px solid var(--border-divider)',
            padding: '12px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em', padding: '0 6px' }}>
            CORE
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 8px',
                borderRadius: 'var(--radius-xs)',
                backgroundColor: 'var(--bg-active-nav)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--text-primary)',
              }}
            >
              <Layers size={12} color="var(--accent)" />
              <span>Overview</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 8px',
                fontSize: '11px',
                color: 'var(--text-secondary)',
              }}
            >
              <Star size={12} />
              <span>Important</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 8px',
                fontSize: '11px',
                color: 'var(--text-secondary)',
              }}
            >
              <BellRing size={12} />
              <span>Unread</span>
              <span
                style={{
                  marginLeft: 'auto',
                  fontSize: '9px',
                  backgroundColor: 'var(--accent-subtle)',
                  color: 'var(--accent)',
                  padding: '1px 4px',
                  borderRadius: '3px',
                }}
              >
                3
              </span>
            </div>
          </div>

          <div style={{ fontSize: '9px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.06em', padding: '6px 6px 0' }}>
            CHANNELS
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px', fontSize: '10.5px', color: 'var(--text-secondary)' }}>
              <Code2 size={11} color="var(--accent)" />
              <span>Developer</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px', fontSize: '10.5px', color: 'var(--text-secondary)' }}>
              <Mail size={11} color="var(--teal)" />
              <span>Communication</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 8px', fontSize: '10.5px', color: 'var(--text-secondary)' }}>
              <Calendar size={11} color="var(--amber)" />
              <span>Calendar</span>
            </div>
          </div>
        </div>

        {/* Content Preview */}
        <div style={{ flex: 1, padding: '14px', backgroundColor: 'var(--bg-main)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Top miniature search */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 10px',
              borderRadius: 'var(--radius-xs)',
              backgroundColor: 'var(--bg-input)',
              border: '1px solid var(--border)',
              fontSize: '11px',
              color: 'var(--text-muted)',
            }}
          >
            <Search size={12} />
            <span>Search activities, pull requests, emails...</span>
          </div>

          {/* KPI Stat Cards row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <div style={{ padding: '8px 10px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Activities</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>128</div>
            </div>
            <div style={{ padding: '8px 10px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Unread</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--warning)' }}>4</div>
            </div>
            <div style={{ padding: '8px 10px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Services</div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--teal)' }}>5 Connected</div>
            </div>
          </div>

          {/* Timeline Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>
              Recent Activity Stream
            </div>

            {/* Item 1 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderLeft: '3px solid var(--accent)',
                borderRadius: 'var(--radius-xs)',
              }}
            >
              <Code2 size={13} color="var(--accent)" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  PR #142: Venture Theme Design System
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>GitHub • 12m ago</div>
              </div>
              <span className="badge badge-primary" style={{ fontSize: '9px', padding: '1px 5px' }}>
                OPEN
              </span>
            </div>

            {/* Item 2 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xs)',
              }}
            >
              <Calendar size={13} color="var(--amber)" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Architecture Sync & Release Review
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Calendar • In 45 mins</div>
              </div>
              <Star size={12} color="var(--amber)" fill="var(--amber)" />
            </div>

            {/* Item 3 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 10px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xs)',
              }}
            >
              <Globe size={13} color="var(--violet)" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Spring Framework 6.2 GA Announcement
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Spring Blog RSS • 2h ago</div>
              </div>
              <CheckCircle2 size={12} color="var(--success)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPreview;
