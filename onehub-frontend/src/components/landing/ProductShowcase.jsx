import React from 'react';
import {
  Code2,
  Calendar,
  Mail,
  Star,
  CheckCircle2,
  BellRing,
  Boxes,
  Globe,
  FolderOpen,
} from 'lucide-react';

export const ProductShowcase = () => {
  return (
    <section id="features" className="landing-section landing-section-border-top">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">PRODUCT CAPABILITIES</span>
          <h2 className="landing-section-title">
            Everything you need to stay in focus.
          </h2>
          <p className="landing-section-desc">
            Engineered around simplicity, readability, and immediate clarity.
          </p>
        </div>

        <div className="landing-showcase-list">
          {/* Showcase 1 – Unified Activity */}
          <div className="landing-showcase-panel">
            <div className="landing-showcase-content">
              <span className="landing-eyebrow" style={{ marginBottom: '8px' }}>UNIFIED TIMELINE</span>
              <h3 className="landing-showcase-title">All your updates, organized.</h3>
              <p className="landing-showcase-desc">
                Bring supported updates together in one timeline. Search, filter and manage activities without jumping between multiple services.
              </p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="var(--teal)" />
                  <span>Full-text search</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="var(--teal)" />
                  <span>Category filtering</span>
                </div>
              </div>
            </div>

            <div className="landing-showcase-preview">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Code2 size={16} color="var(--accent)" />
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>GitHub: Merged PR #88</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>developer • 15m ago</div>
                    </div>
                  </div>
                  <span className="badge badge-success">MERGED</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Mail size={16} color="var(--coral)" />
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>Weekly Product Operations Digest</div>
                      <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>communication • 1h ago</div>
                    </div>
                  </div>
                  <span className="badge badge-secondary">UNREAD</span>
                </div>
              </div>
            </div>
          </div>

          {/* Showcase 2 – Your Priorities */}
          <div className="landing-showcase-panel reverse">
            <div className="landing-showcase-content">
              <span className="landing-eyebrow" style={{ marginBottom: '8px' }}>ATTENTION MANAGEMENT</span>
              <h3 className="landing-showcase-title">Know what matters.</h3>
              <p className="landing-showcase-desc">
                Keep important updates visible and separate the noise from the information that deserves your attention.
              </p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Star size={15} color="var(--amber)" fill="var(--amber)" />
                  <span>Star high priority</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <BellRing size={15} color="var(--accent)" />
                  <span>Zero inbox unread queue</span>
                </div>
              </div>
            </div>

            <div className="landing-showcase-preview">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ padding: '12px', backgroundColor: 'var(--amber-subtle)', border: '1px solid var(--amber)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--amber)' }}>STARRED PRIORITY</span>
                    <Star size={14} color="var(--amber)" fill="var(--amber)" />
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Q4 Release Deployment Planning & Checklist
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Occurring today at 3:00 PM • Google Calendar
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Unread digital activity queue</span>
                  <span className="badge badge-warning">4 Pending</span>
                </div>
              </div>
            </div>
          </div>

          {/* Showcase 3 – Connected Services */}
          <div className="landing-showcase-panel">
            <div className="landing-showcase-content">
              <span className="landing-eyebrow" style={{ marginBottom: '8px' }}>INTEGRATIONS DIRECTORY</span>
              <h3 className="landing-showcase-title">Bring your tools together.</h3>
              <p className="landing-showcase-desc">
                Connect supported services and manage their updates from one organized workspace.
              </p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Boxes size={15} color="var(--accent)" />
                  <span>AES-256 token encryption</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={15} color="var(--teal)" />
                  <span>Automated synchronization</span>
                </div>
              </div>
            </div>

            <div className="landing-showcase-preview">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                <div style={{ padding: '10px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <Code2 size={15} color="var(--accent)" />
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>GitHub</span>
                  </div>
                  <span className="badge badge-success" style={{ fontSize: '10px' }}>CONNECTED</span>
                </div>

                <div style={{ padding: '10px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <Globe size={15} color="var(--violet)" />
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>RSS Feeds</span>
                  </div>
                  <span className="badge badge-success" style={{ fontSize: '10px' }}>CONNECTED</span>
                </div>

                <div style={{ padding: '10px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <Mail size={15} color="var(--coral)" />
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>Gmail</span>
                  </div>
                  <span className="badge badge-warning" style={{ fontSize: '10px' }}>CONFIG REQUIRED</span>
                </div>

                <div style={{ padding: '10px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <FolderOpen size={15} color="var(--amber)" />
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>Google Drive</span>
                  </div>
                  <span className="badge badge-warning" style={{ fontSize: '10px' }}>CONFIG REQUIRED</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductShowcase;
