import React from 'react';
import { Cable, Layers, CheckCircle2 } from 'lucide-react';

export const HowItWorks = () => {
  const steps = [
    {
      num: '01',
      title: 'Connect',
      desc: 'Connect the services supported by OneHub using secure tokens or feed links.',
      icon: Cable,
    },
    {
      num: '02',
      title: 'Organize',
      desc: 'Bring supported activity into one structured, categorized workspace.',
      icon: Layers,
    },
    {
      num: '03',
      title: 'Focus',
      desc: 'Find important updates, manage activity and stay organized without context switching.',
      icon: CheckCircle2,
    },
  ];

  return (
    <section id="how-it-works" className="landing-section landing-section-border-top">
      <div className="landing-container">
        <div className="landing-section-header">
          <span className="landing-eyebrow">WORKFLOW & ARCHITECTURE</span>
          <h2 className="landing-section-title">Simple by design.</h2>
          <p className="landing-section-desc">
            Getting started takes less than two minutes. No complex setups or fragile scrapers.
          </p>
        </div>

        <div className="landing-steps-grid">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="landing-step-card">
                <span className="landing-step-num">{step.num}</span>
                <div style={{ marginBottom: '14px' }}>
                  <Icon size={24} color="var(--accent)" />
                </div>
                <h3 className="landing-step-title">{step.title}</h3>
                <p className="landing-step-desc">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
