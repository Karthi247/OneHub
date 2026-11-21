import React from 'react';
import { Shield, Key, Bell, Power } from 'lucide-react';

export const PrivacySection = () => {
  const principles = [
    {
      title: 'Your connections',
      desc: 'Choose which services to connect and what data to synchronize into your hub.',
      icon: Key,
    },
    {
      title: 'Your data',
      desc: 'Keep your activity private. Tokens are encrypted using AES-256 before storage.',
      icon: Shield,
    },
    {
      title: 'Your preferences',
      desc: 'Control email and push alert preferences. Zero unauthorized ad tracking.',
      icon: Bell,
    },
    {
      title: 'Your choice',
      desc: 'Disconnect services, wipe credentials, or export all data at any time.',
      icon: Power,
    },
  ];

  return (
    <section id="about" className="landing-section landing-section-border-top">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">SECURITY & INTEGRITY</span>
          <h2 className="landing-section-title">Your digital activity. Your control.</h2>
          <p className="landing-section-desc">
            OneHub is designed around transparency and user control.
          </p>
        </div>

        <div className="landing-privacy-grid">
          {principles.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.title} className="landing-privacy-card">
                <div className="landing-privacy-icon">
                  <Icon size={18} />
                </div>
                <h3 className="landing-privacy-title">{p.title}</h3>
                <p className="landing-privacy-desc">{p.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PrivacySection;
