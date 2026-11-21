import React from 'react';
import { Layers, Star, Zap } from 'lucide-react';

export const ValueProposition = () => {
  const values = [
    {
      icon: Layers,
      color: 'var(--accent)',
      title: 'One place',
      desc: 'See supported updates from different services in one workspace.',
    },
    {
      icon: Star,
      color: 'var(--amber)',
      title: 'Clear priorities',
      desc: 'Keep important and unread activities easy to find.',
    },
    {
      icon: Zap,
      color: 'var(--teal)',
      title: 'Less switching',
      desc: 'Spend less time moving between apps and more time on what matters.',
    },
  ];

  return (
    <section className="landing-section landing-section-border-top">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">EFFICIENCY BY DESIGN</span>
          <h2 className="landing-section-title">
            Your digital world is everywhere. Your focus shouldn't be.
          </h2>
          <p className="landing-section-desc">
            Too many apps. Too many updates. Too many places to check. OneHub brings supported activity into one organized view.
          </p>
        </div>

        <div className="landing-values-grid">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="landing-value-card">
                <div className="landing-value-icon">
                  <Icon size={20} color={v.color} />
                </div>
                <h3 className="landing-value-title">{v.title}</h3>
                <p className="landing-value-desc">{v.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;
