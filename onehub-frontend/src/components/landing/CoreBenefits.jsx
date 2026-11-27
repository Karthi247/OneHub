import React from 'react';
import { Layers, Target, FolderCheck } from 'lucide-react';

export const CoreBenefits = () => {
  const benefits = [
    {
      icon: Layers,
      title: 'Everything in one place',
      description:
        'Follow GitHub pull requests, emails, calendar events, and web feeds from a single unified stream.',
    },
    {
      icon: Target,
      title: 'Stay focused',
      description:
        'Cut through constant tab switching with clear unread counts, priority highlights, and quiet organization.',
    },
    {
      icon: FolderCheck,
      title: 'Your digital world, organized',
      description:
        'Every update is automatically categorized, searchable, and structured around how you actually work.',
    },
  ];

  return (
    <section id="about" className="landing-benefits-section">
      <div className="landing-container">
        <div className="landing-benefits-grid">
          {benefits.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="landing-benefit-item">
                <div className="landing-benefit-icon">
                  <Icon size={17} />
                </div>
                <h2 className="landing-benefit-title">{item.title}</h2>
                <p className="landing-benefit-desc">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CoreBenefits;
