import React from 'react';

export const ActivityDistributionChart = ({ categoryDistribution = {}, sourceDistribution = {} }) => {
  const categoryEntries = Object.entries(categoryDistribution);
  const totalCategoryActivities = categoryEntries.reduce((sum, [, count]) => sum + count, 0);

  // Palette-aligned category tones
  const getCategoryColor = (cat = '') => {
    switch (cat.toLowerCase()) {
      case 'developer': return 'var(--accent)';
      case 'communication': return 'var(--teal)';
      case 'calendar': return 'var(--amber)';
      case 'shopping': return 'var(--coral)';
      case 'web': return 'var(--violet)';
      case 'social': return 'var(--accent)';
      case 'files': return 'var(--teal)';
      default: return 'var(--text-muted)';
    }
  };

  return (
    <div className="card" style={{ padding: '18px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div>
          <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            Activity Distribution
          </h3>
          <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Volume breakdown across digital channels
          </p>
        </div>
        <span className="badge badge-secondary">{totalCategoryActivities} Total</span>
      </div>

      {categoryEntries.length === 0 ? (
        <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
          No activities indexed yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
          {categoryEntries.map(([category, count]) => {
            const percentage = totalCategoryActivities > 0
              ? Math.round((count / totalCategoryActivities) * 100)
              : 0;
            const barColor = getCategoryColor(category);

            return (
              <div key={category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', marginBottom: '4px' }}>
                  <span style={{ textTransform: 'capitalize', fontWeight: 500, color: 'var(--text-primary)' }}>
                    {category}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {count} ({percentage}%)
                  </span>
                </div>
                <div
                  style={{
                    height: '5px',
                    width: '100%',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-xs)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${percentage}%`,
                      backgroundColor: barColor,
                      borderRadius: 'var(--radius-xs)',
                      transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActivityDistributionChart;
