import React, { useState } from 'react';
import {
  LayoutDashboard,
  Inbox,
  Star,
  BellRing,
  Code2,
  Mail,
  Calendar,
  Globe,
  Search,
} from 'lucide-react';

const SAMPLE_FEED = [
  {
    id: 1,
    source: 'GitHub',
    category: 'developer',
    title: 'Pull Request #142: Unified Activity Sync Engine',
    detail: 'karthi/onehub-core • Ready for review — 4 files changed',
    time: '8m ago',
    unread: true,
    important: true,
    icon: Code2,
  },
  {
    id: 2,
    source: 'Gmail',
    category: 'communication',
    title: 'Q4 Product Roadmap & Release Milestones',
    detail: 'From Design Team • Updated timeline and review checklist attached',
    time: '24m ago',
    unread: true,
    important: false,
    icon: Mail,
  },
  {
    id: 3,
    source: 'Calendar',
    category: 'calendar',
    title: 'Architecture Review & Sprint Planning',
    detail: 'Starts in 35 minutes • Meet link ready',
    time: 'In 35m',
    unread: false,
    important: true,
    icon: Calendar,
  },
  {
    id: 4,
    source: 'Web RSS',
    category: 'web',
    title: 'Spring Framework 6.2 Release Notes',
    detail: 'spring.io/blog • Performance improvements and virtual thread updates',
    time: '2h ago',
    unread: false,
    important: false,
    icon: Globe,
  },
  {
    id: 5,
    source: 'GitHub',
    category: 'developer',
    title: 'CI Workflow Passed: Main Branch Build #894',
    detail: 'All 48 integration and unit checks succeeded in 1m 42s',
    time: '3h ago',
    unread: false,
    important: false,
    icon: Code2,
  },
];

export const ProductPreview = () => {
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredItems = SAMPLE_FEED.filter((item) => {
    if (activeFilter === 'unread') return item.unread;
    if (activeFilter === 'important') return item.important;
    return true;
  });

  return (
    <section id="product" className="landing-showcase-section">
      <div className="landing-container">
        <div className="landing-preview-frame">
          {/* Window Chrome */}
          <div className="landing-window-bar">
            <div className="landing-window-dots">
              <span className="landing-window-dot" />
              <span className="landing-window-dot" />
              <span className="landing-window-dot" />
            </div>
            <div className="landing-window-title">OneHub — Unified Workspace</div>
            <div style={{ width: '44px' }} />
          </div>

          {/* Application Shell */}
          <div className="landing-app-shell">
            {/* Sidebar */}
            <aside className="landing-app-sidebar">
              <div>
                <div className="landing-app-nav-label">Workspace</div>
                <div className="landing-app-nav-item active">
                  <span className="landing-app-nav-left">
                    <LayoutDashboard size={14} />
                    <span>Overview</span>
                  </span>
                </div>
                <div className="landing-app-nav-item">
                  <span className="landing-app-nav-left">
                    <Inbox size={14} />
                    <span>All Activity</span>
                  </span>
                  <span className="landing-app-count">128</span>
                </div>
                <div className="landing-app-nav-item">
                  <span className="landing-app-nav-left">
                    <BellRing size={14} />
                    <span>Unread</span>
                  </span>
                </div>
                <div className="landing-app-nav-item">
                  <span className="landing-app-nav-left">
                    <Star size={14} />
                    <span>Important</span>
                  </span>
                </div>
              </div>

              <div>
                <div className="landing-app-nav-label">Sources</div>
                <div className="landing-app-nav-item">
                  <span className="landing-app-nav-left">
                    <Code2 size={14} />
                    <span>GitHub</span>
                  </span>
                </div>
                <div className="landing-app-nav-item">
                  <span className="landing-app-nav-left">
                    <Mail size={14} />
                    <span>Email</span>
                  </span>
                </div>
                <div className="landing-app-nav-item">
                  <span className="landing-app-nav-left">
                    <Calendar size={14} />
                    <span>Calendar</span>
                  </span>
                </div>
                <div className="landing-app-nav-item">
                  <span className="landing-app-nav-left">
                    <Globe size={14} />
                    <span>Web Feeds</span>
                  </span>
                </div>
              </div>
            </aside>

            {/* Main Activity Workspace */}
            <div className="landing-app-main">
              <div className="landing-app-topbar">
                <div className="landing-app-search">
                  <Search size={13} />
                  <span>Search updates, commits, emails...</span>
                </div>

                <div className="landing-app-filters" role="tablist" aria-label="Preview feed filters">
                  {[
                    { id: 'all', label: 'All Updates' },
                    { id: 'unread', label: 'Unread' },
                    { id: 'important', label: 'Important' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`landing-app-pill ${activeFilter === tab.id ? 'active' : ''}`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="landing-feed-list">
                {filteredItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className={`landing-feed-row ${item.unread ? 'unread' : ''}`}
                    >
                      <div className="landing-feed-icon">
                        <Icon size={15} />
                      </div>

                      <div className="landing-feed-body">
                        <div className="landing-feed-title-row">
                          <span className="landing-feed-title">{item.title}</span>
                          {item.important && (
                            <Star size={12} color="var(--lp-accent)" fill="var(--lp-accent)" />
                          )}
                        </div>
                        <div className="landing-feed-meta">{item.detail}</div>
                      </div>

                      <div className="landing-feed-right">
                        <span className="landing-source-tag">{item.source}</span>
                        <span className="landing-feed-time">{item.time}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductPreview;
