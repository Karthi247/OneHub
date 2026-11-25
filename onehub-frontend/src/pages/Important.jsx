import React, { useState, useEffect } from 'react';
import { Star, Inbox, ChevronLeft, ChevronRight } from 'lucide-react';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';
import PageBackButton from '../components/common/PageBackButton';

export const Important = () => {
  const { showToast } = useToast();
  const [activities, setActivities] = useState([]);
  const [pageData, setPageData] = useState({ currentPage: 0, totalPages: 1, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchImportantActivities();
  }, [pageData.currentPage]);

  const fetchImportantActivities = async () => {
    try {
      setLoading(true);
      const response = await activityService.getImportantActivities({
        page: pageData.currentPage,
        size: 15,
      });
      if (response?.data) {
        setActivities(response.data.content || []);
        setPageData({
          currentPage: response.data.currentPage,
          totalPages: response.data.totalPages || 1,
          totalElements: response.data.totalElements || 0,
        });
      }
    } catch (err) {
      showToast(err.message || 'Failed to fetch important activities', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleImportant = async (id, isImportant) => {
    try {
      await activityService.markAsImportant(id, isImportant);
      if (!isImportant) {
        setActivities((prev) => prev.filter((a) => a.id !== id));
        if (selectedActivity?.id === id) setSelectedActivity(null);
        showToast('Removed from Important', 'success');
      } else {
        setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, important: isImportant } : a)));
      }
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleToggleRead = async (id, isRead) => {
    try {
      await activityService.markAsRead(id, isRead);
      setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, read: isRead } : a)));
      if (selectedActivity?.id === id) {
        setSelectedActivity((prev) => ({ ...prev, read: isRead }));
      }
      showToast(`Marked as ${isRead ? 'read' : 'unread'}`, 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleArchive = async (id, isArchived) => {
    try {
      await activityService.archiveActivity(id, isArchived);
      setActivities((prev) => prev.filter((a) => a.id !== id));
      setSelectedActivity(null);
      showToast('Activity archived', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await activityService.deleteActivity(deleteId);
      setActivities((prev) => prev.filter((a) => a.id !== deleteId));
      if (selectedActivity?.id === deleteId) setSelectedActivity(null);
      showToast('Activity deleted', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div>
      <PageBackButton />
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Star size={20} color="var(--warning)" fill="var(--warning)" />
            <span>Important Activities</span>
          </h1>
          <p className="page-subtitle">
            Critical events, priority pull requests, urgent emails, and scheduled meetings ({pageData.totalElements} records)
          </p>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} height="76px" />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No important activities"
          description="Click the star icon on any activity to pin it here for quick access."
        />
      ) : (
        <div>
          {activities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onSelect={(item) => setSelectedActivity(item)}
              onToggleRead={handleToggleRead}
              onToggleImportant={handleToggleImportant}
              onArchive={handleArchive}
            />
          ))}

          {/* Pagination Controls */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '24px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border)',
            }}
          >
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Page {pageData.currentPage + 1} of {pageData.totalPages || 1}
            </span>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={pageData.currentPage <= 0}
                onClick={() => setPageData((p) => ({ ...p, currentPage: p.currentPage - 1 }))}
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </button>

              <button
                className="btn btn-secondary btn-sm"
                disabled={pageData.currentPage >= pageData.totalPages - 1}
                onClick={() => setPageData((p) => ({ ...p, currentPage: p.currentPage + 1 }))}
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <ActivityDetailDrawer
        activity={selectedActivity}
        isOpen={!!selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onToggleRead={handleToggleRead}
        onToggleImportant={handleToggleImportant}
        onArchive={handleArchive}
        onDelete={(id) => setDeleteId(id)}
      />

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Activity"
        message="Are you sure you want to permanently delete this important activity?"
        confirmText="Delete"
        isDanger={true}
      />
    </div>
  );
};

export default Important;
