import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import PageBackButton from '../components/common/PageBackButton';
import {
  Mail,
  Calendar,
  Code2,
  ShoppingBag,
  Globe,
  Share2,
  FolderOpen,
  Tag,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from 'lucide-react';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';

export const CategoryPage = () => {
  const { category = '' } = useParams();
  const { showToast } = useToast();

  const [activities, setActivities] = useState([]);
  const [pageData, setPageData] = useState({ currentPage: 0, totalPages: 1, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const getCategoryMeta = (cat = '') => {
    switch (cat.toLowerCase()) {
      case 'communication':
        return {
          title: 'Communication Hub',
          desc: 'Email threads, team messages, and notification digests.',
          icon: Mail,
          color: 'var(--success)',
        };
      case 'calendar':
        return {
          title: 'Calendar & Meetings',
          desc: 'Upcoming events, meeting reminders, and scheduled appointments.',
          icon: Calendar,
          color: 'var(--warning)',
        };
      case 'developer':
        return {
          title: 'Developer Central',
          desc: 'GitHub pull requests, issues, repository events, and workflow runs.',
          icon: Code2,
          color: 'var(--accent)',
        };
      case 'shopping':
        return {
          title: 'Shopping & Orders',
          desc: 'Order confirmations, shipping updates, and delivery tracking.',
          icon: ShoppingBag,
          color: 'var(--danger)',
        };
      case 'web':
        return {
          title: 'Web & RSS Subscriptions',
          desc: 'RSS/Atom feeds, technical blog releases, and web bookmarks.',
          icon: Globe,
          color: '#A78BFA',
        };
      case 'social':
        return {
          title: 'Social & Professional Network',
          desc: 'Community activity, connection updates, and profile views.',
          icon: Share2,
          color: '#38BDF8',
        };
      case 'files':
        return {
          title: 'Cloud Files & Storage',
          desc: 'Document edits, cloud drive updates, and shared attachments.',
          icon: FolderOpen,
          color: '#FB923C',
        };
      default:
        return {
          title: `${cat.charAt(0).toUpperCase() + cat.slice(1)} Activities`,
          desc: 'Activities filtered by category.',
          icon: Tag,
          color: 'var(--accent)',
        };
    }
  };

  const meta = getCategoryMeta(category);
  const CategoryIcon = meta.icon;

  useEffect(() => {
    fetchCategoryActivities();
  }, [category, pageData.currentPage]);

  const fetchCategoryActivities = async () => {
    try {
      setLoading(true);
      const response = await activityService.getActivitiesByCategory(category.toLowerCase(), {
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
      showToast(err.message || `Failed to fetch ${category} activities`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRead = async (id, isRead, { automatic = false } = {}) => {
    try {
      await activityService.markAsRead(id, isRead);
      setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, read: isRead } : a)));
      if (selectedActivity?.id === id) setSelectedActivity((prev) => ({ ...prev, read: isRead }));
      if (!automatic) showToast(`Marked as ${isRead ? 'read' : 'unread'}`, 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleToggleImportant = async (id, isImportant) => {
    try {
      await activityService.markAsImportant(id, isImportant);
      setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, important: isImportant } : a)));
      if (selectedActivity?.id === id) setSelectedActivity((prev) => ({ ...prev, important: isImportant }));
      showToast(`Marked as ${isImportant ? 'important' : 'standard'}`, 'success');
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
            <CategoryIcon size={20} color={meta.color} />
            <span>{meta.title}</span>
          </h1>
          <p className="page-subtitle">
            {meta.desc} ({pageData.totalElements} records)
          </p>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} height="76px" />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={CategoryIcon}
          title={`No ${category} activities`}
          description={`There are currently no recorded activities for ${category}.`}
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
        message="Are you sure you want to permanently delete this activity?"
        confirmText="Delete"
        isDanger={true}
      />
    </div>
  );
};

export default CategoryPage;
