import React from 'react';

export const ActivityDistributionChart = ({ categoryDistribution = {}, sourceDistribution = {} }) => {
  const categoryEntries = Object.entries(categoryDistribution);
  const totalCategoryActivities = categoryEntries.reduce((sum, [, count]) => sum + count, 0);

  const getCategoryColor = (cat = '') => {
    switch (cat.toLowerCase()) {
      case 'developer': return '#5B9CFF';
      case 'communication': return '#32C98A';
      case 'calendar': return '#F2B84B';
      case 'shopping': return '#F16B75';
      case 'web': return '#A78BFA';
      case 'social': return '#38BDF8';
      case 'files': return '#FB923C';
      default: return '#94A3B8';
    }
  };

  return (
    <div className="card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
            Activity Distribution
          </h3>
          <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Breakdown across connected digital categories
          </p>
        </div>
        <span className="badge badge-secondary">{totalCategoryActivities} Total Records</span>
      </div>

      {categoryEntries.length === 0 ? (
        <div style={{ padding: '30px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
          No activity metrics recorded yet.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {categoryEntries.map(([category, count]) => {
            const percentage = totalCategoryActivities > 0
              ? Math.round((count / totalCategoryActivities) * 100)
              : 0;
            const barColor = getCategoryColor(category);

            return (
              <div key={category}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '6px' }}>
                  <span style={{ textTransform: 'capitalize', fontWeight: 500, color: 'var(--text-primary)' }}>
                    {category}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {count} ({percentage}%)
                  </span>
                </div>
                <div
                  style={{
                    height: '8px',
                    width: '100%',
                    backgroundColor: 'var(--bg-secondary)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${percentage}%`,
                      backgroundColor: barColor,
                      borderRadius: '4px',
                      transition: 'width 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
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
