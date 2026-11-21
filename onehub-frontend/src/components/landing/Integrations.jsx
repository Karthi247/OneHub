import React from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Mail,
  Calendar,
  FolderOpen,
  MessageSquare,
  Globe,
  Share2,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Integrations = () => {
  const { user } = useAuth();

  const services = [
    {
      name: 'GitHub',
      icon: Code2,
      color: 'var(--accent)',
      status: 'Available',
      badgeClass: 'badge-success',
    },
    {
      name: 'RSS / Atom',
      icon: Globe,
      color: 'var(--violet)',
      status: 'Available',
      badgeClass: 'badge-success',
    },
    {
      name: 'Gmail',
      icon: Mail,
      color: 'var(--coral)',
      status: 'Requires Config',
      badgeClass: 'badge-warning',
    },
    {
      name: 'Google Calendar',
      icon: Calendar,
      color: 'var(--teal)',
      status: 'Requires Config',
      badgeClass: 'badge-warning',
    },
    {
      name: 'Google Drive',
      icon: FolderOpen,
      color: 'var(--amber)',
      status: 'Requires Config',
      badgeClass: 'badge-warning',
    },
    {
      name: 'Telegram',
      icon: MessageSquare,
      color: 'var(--accent)',
      status: 'Requires Config',
      badgeClass: 'badge-warning',
    },
    {
      name: 'Microsoft Outlook',
      icon: Mail,
      color: 'var(--accent)',
      status: 'Coming Soon',
      badgeClass: 'badge-secondary',
    },
    {
      name: 'Discord',
      icon: MessageSquare,
      color: 'var(--violet)',
      status: 'Coming Soon',
      badgeClass: 'badge-secondary',
    },
    {
      name: 'LinkedIn',
      icon: Share2,
      color: 'var(--accent)',
      status: 'Coming Soon',
      badgeClass: 'badge-secondary',
    },
    {
      name: 'Amazon',
      icon: ShoppingBag,
      color: 'var(--amber)',
      status: 'Coming Soon',
      badgeClass: 'badge-secondary',
    },
  ];

  return (
    <section id="integrations" className="landing-section landing-section-border-top">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">ECOSYSTEM COMPATIBILITY</span>
          <h2 className="landing-section-title">
            Your favorite services. One workspace.
          </h2>
          <p className="landing-section-desc">
            Connect supported services and bring their updates together in OneHub.
          </p>
        </div>

        <div className="landing-integrations-grid">
          {services.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.name} className="landing-integration-tile">
                <div className="landing-integration-tile-icon">
                  <Icon size={20} color={item.color} />
                </div>
                <div className="landing-integration-tile-name">{item.name}</div>
                <span className={`badge ${item.badgeClass}`} style={{ fontSize: '10px' }}>
                  {item.status}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link
            to={user ? "/integrations" : "/login"}
            className="btn btn-secondary"
            style={{ display: 'inline-flex', padding: '9px 18px' }}
          >
            <span>Explore Integrations</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Integrations;
