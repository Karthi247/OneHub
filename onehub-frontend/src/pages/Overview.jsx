import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  BellRing,
  Star,
  Boxes,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import ActivityDistributionChart from '../components/dashboard/ActivityDistributionChart';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import dashboardService from '../services/dashboardService';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const Overview = () => {
  const { user, isDemoMode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [importantActivities, setImportantActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);

  useEffect(() => {
    fetchDashboardData();

    const handleUpdate = () => fetchDashboardData();
    window.addEventListener('activity-updated', handleUpdate);
    return () => window.removeEventListener('activity-updated', handleUpdate);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryRes, recentRes, importantRes] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getRecentActivities(),
        dashboardService.getImportant(),
      ]);

      if (summaryRes?.data) setSummary(summaryRes.data);
      if (recentRes?.data) setRecentActivities(recentRes.data);
      if (importantRes?.data) setImportantActivities(importantRes.data);
    } catch (err) {
      showToast(err.message || 'Failed to fetch dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRead = async (id, isRead) => {
    try {
      await activityService.markAsRead(id, isRead);
      fetchDashboardData();
      if (selectedActivity?.id === id) {
        setSelectedActivity((prev) => ({ ...prev, read: isRead }));
      }
      showToast(`Activity marked as ${isRead ? 'read' : 'unread'}`, 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleToggleImportant = async (id, isImportant) => {
    try {
      await activityService.markAsImportant(id, isImportant);
      fetchDashboardData();
      if (selectedActivity?.id === id) {
        setSelectedActivity((prev) => ({ ...prev, important: isImportant }));
      }
      showToast(`Activity marked as ${isImportant ? 'important' : 'normal'}`, 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleArchive = async (id, isArchived) => {
    try {
      await activityService.archiveActivity(id, isArchived);
      fetchDashboardData();
      setSelectedActivity(null);
      showToast('Activity archived', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await activityService.deleteActivity(id);
      fetchDashboardData();
      setSelectedActivity(null);
      showToast('Activity deleted', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <span>Welcome back, {user?.fullName || 'User'}</span>
          </h1>
          <p className="page-subtitle">
            Here is what happened across your connected digital services today.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/activities')}>
            <span>View All Activity</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <StatCard
          title="Total Activities"
          value={summary?.totalActivities}
          subtitle="Indexed across all providers"
          icon={Layers}
          color="var(--accent)"
          onClick={() => navigate('/activities')}
        />
        <StatCard
          title="Unread Updates"
          value={summary?.unreadActivities}
          subtitle="Pending your attention"
          icon={BellRing}
          color="var(--warning)"
          onClick={() => navigate('/unread')}
        />
        <StatCard
          title="Important Activities"
          value={summary?.importantActivities}
          subtitle="High priority items"
          icon={Star}
          color="var(--danger)"
          onClick={() => navigate('/important')}
        />
        <StatCard
          title="Connected Integrations"
          value={summary?.connectedIntegrations}
          subtitle="Active real-time channels"
          icon={Boxes}
          color="var(--success)"
          onClick={() => navigate('/integrations')}
        />
      </div>

      {/* Main Dashboard Layout: Two Columns */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Recent Activities Timeline */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="var(--accent)" />
              <span>Recent Activity Timeline</span>
            </h2>
            <button
              onClick={() => navigate('/activities')}
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '12px' }}
            >
              Browse all
            </button>
          </div>

          {loading ? (
            <LoadingSkeleton count={4} height="76px" />
          ) : recentActivities.length === 0 ? (
            <EmptyState
              title="No recent activities"
              description="Connect an integration like RSS or GitHub to stream live digital activities into OneHub."
              action={
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/integrations')}>
                  Explore Integrations
                </button>
              }
            />
          ) : (
            <div>
              {recentActivities.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  onSelect={(item) => setSelectedActivity(item)}
                  onToggleRead={handleToggleRead}
                  onToggleImportant={handleToggleImportant}
                  onArchive={handleArchive}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Distribution & Important Highlights */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Category Distribution Chart */}
          <ActivityDistributionChart
            categoryDistribution={summary?.categoryDistribution || {}}
            sourceDistribution={summary?.sourceDistribution || {}}
          />

          {/* Important Updates Box */}
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Star size={16} color="var(--warning)" fill="var(--warning)" />
                <span>Important Highlights</span>
              </h3>
              <span className="badge badge-warning">{importantActivities.length} Pinned</span>
            </div>

            {loading ? (
              <LoadingSkeleton count={2} height="65px" />
            ) : importantActivities.length === 0 ? (
              <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                No activities currently starred as important.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {importantActivities.slice(0, 4).map((activity) => (
                  <div
                    key={activity.id}
                    onClick={() => setSelectedActivity(activity)}
                    style={{
                      padding: '12px',
                      backgroundColor: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      border: '1px solid var(--border)',
                      transition: 'var(--transition)',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-focus)')}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span className="activity-source">{activity.sourceName}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {new Date(activity.occurredAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', truncate: true, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {activity.title}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activity Details Drawer */}
      <ActivityDetailDrawer
        activity={selectedActivity}
        isOpen={!!selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onToggleRead={handleToggleRead}
        onToggleImportant={handleToggleImportant}
        onArchive={handleArchive}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Overview;
