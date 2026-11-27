import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layers, CheckCheck, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityFilterBar from '../components/activity/ActivityFilterBar';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';
import PageBackButton from '../components/common/PageBackButton';

export const AllActivity = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [pageData, setPageData] = useState({ currentPage: 0, totalPages: 1, totalElements: 0 });
  const [loading, setLoading] = useState(true);

  // Filters state initialized from query params if available
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSource, setSelectedSource] = useState(searchParams.get('source') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('occurredAt,desc');

  // Drawer & Modal state
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchActivities();
  }, [pageData.currentPage, searchQuery, selectedCategory, selectedSource, statusFilter, sortOrder]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const params = {
        page: pageData.currentPage,
        size: 15,
        sort: sortOrder,
      };

      if (searchQuery.trim()) params.q = searchQuery.trim();
      if (selectedCategory) params.category = selectedCategory;
      if (selectedSource) params.source = selectedSource;

      if (statusFilter === 'unread') params.isRead = false;
      if (statusFilter === 'read') params.isRead = true;
      if (statusFilter === 'important') params.isImportant = true;

      const response = await activityService.getActivities(params);
      if (response?.data) {
        setActivities(response.data.content || []);
        setPageData({
          currentPage: response.data.currentPage,
          totalPages: response.data.totalPages || 1,
          totalElements: response.data.totalElements || 0,
        });
      }
    } catch (err) {
      showToast(err.message || 'Error fetching activities', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRead = async (id, isRead) => {
    try {
      await activityService.markAsRead(id, isRead);
      setActivities((prev) =>
        prev.map((a) => (a.id === id ? { ...a, read: isRead } : a))
      );
      if (selectedActivity?.id === id) {
        setSelectedActivity((prev) => ({ ...prev, read: isRead }));
      }
      showToast(`Marked as ${isRead ? 'read' : 'unread'}`, 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleToggleImportant = async (id, isImportant) => {
    try {
      await activityService.markAsImportant(id, isImportant);
      setActivities((prev) =>
        prev.map((a) => (a.id === id ? { ...a, important: isImportant } : a))
      );
      if (selectedActivity?.id === id) {
        setSelectedActivity((prev) => ({ ...prev, important: isImportant }));
      }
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
      if (selectedActivity?.id === deleteId) {
        setSelectedActivity(null);
      }
      showToast('Activity permanently deleted', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setDeleteId(null);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await activityService.markAllAsRead();
      setActivities((prev) => prev.map((a) => ({ ...a, read: true })));
      showToast('All activities marked as read', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedSource('');
    setStatusFilter('all');
    setSortOrder('occurredAt,desc');
    setPageData((prev) => ({ ...prev, currentPage: 0 }));
    setSearchParams({});
  };

  return (
    <div>
      <PageBackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Layers size={20} color="var(--accent)" />
            <span>All Activity</span>
          </h1>
          <p className="page-subtitle">
            Search, filter, and organize all events across your connected services ({pageData.totalElements} records)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleMarkAllRead}>
            <CheckCheck size={15} />
            <span>Mark All as Read</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <ActivityFilterBar
        searchQuery={searchQuery}
        onSearchChange={(q) => { setSearchQuery(q); setPageData((p) => ({ ...p, currentPage: 0 })); }}
        selectedCategory={selectedCategory}
        onCategoryChange={(cat) => { setSelectedCategory(cat); setPageData((p) => ({ ...p, currentPage: 0 })); }}
        statusFilter={statusFilter}
        onStatusFilterChange={(st) => { setStatusFilter(st); setPageData((p) => ({ ...p, currentPage: 0 })); }}
        sortOrder={sortOrder}
        onSortOrderChange={(sort) => { setSortOrder(sort); setPageData((p) => ({ ...p, currentPage: 0 })); }}
        onResetFilters={handleResetFilters}
      />
      <nav className="workspace-tabs inbox-source-tabs" aria-label="Inbox source filters">
        {[['All', '', ''], ['GitHub', 'developer', ''], ['Gmail', '', 'Gmail'], ['Calendar', 'calendar', '']].map(([label, category, source]) => (
          <button key={label} className={selectedCategory === category && selectedSource === source ? 'active' : ''} onClick={() => { setSelectedCategory(category); setSelectedSource(source); setPageData((p) => ({ ...p, currentPage: 0 })); }}>
            {label}
          </button>
        ))}
      </nav>

      {/* Activity List */}
      {loading ? (
        <LoadingSkeleton count={5} height="76px" />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No activities found"
          description="No digital activities match your query or filter criteria. Try resetting filters."
          action={
            <button className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
              Reset Filters
            </button>
          }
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
              onCreateTask={(item) => navigate('/tasks', { state: { prefillTitle: item.title, category: item.category === 'developer' ? 'Developer' : 'Personal' } })}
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

      {/* Detail Drawer */}
      <ActivityDetailDrawer
        activity={selectedActivity}
        isOpen={!!selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onToggleRead={handleToggleRead}
        onToggleImportant={handleToggleImportant}
        onArchive={handleArchive}
        onDelete={(id) => setDeleteId(id)}
      />

      {/* Confirmation Dialog for Permanent Deletion */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Activity"
        message="Are you sure you want to permanently delete this activity? This record cannot be recovered."
        confirmText="Delete"
        isDanger={true}
      />
    </div>
  );
};

export default AllActivity;
