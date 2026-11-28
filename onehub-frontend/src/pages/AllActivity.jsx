import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Layers, CheckCheck, ChevronLeft, ChevronRight, Inbox, Search,
  ChevronDown, ChevronUp, Code2, Mail, Calendar, Grid3X3,
} from 'lucide-react';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityFilterBar from '../components/activity/ActivityFilterBar';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';
import '../styles/activity-redesign.css';

/* ── date-grouping helper ─────────────────────────── */
const getDateGroup = (dateStr) => {
  if (!dateStr) return 'Older';
  const d = new Date(dateStr);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - startOfToday.getDay()); // Sunday

  if (d >= startOfToday) return 'Today';
  if (d >= startOfYesterday) return 'Yesterday';
  if (d >= startOfWeek) return 'Earlier this week';
  return 'Older';
};

const GROUP_ORDER = ['Today', 'Yesterday', 'Earlier this week', 'Older'];

export const AllActivity = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [pageData, setPageData] = useState({ currentPage: 0, totalPages: 1, totalElements: 0 });
  const [loading, setLoading] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState({});

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSource, setSelectedSource] = useState(searchParams.get('source') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('occurredAt,desc');

  // Drawer & Modal
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchActivities();
  }, [pageData.currentPage, searchQuery, selectedCategory, selectedSource, statusFilter, sortOrder]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const params = { page: pageData.currentPage, size: 30, sort: sortOrder };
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

  /* ── derived summary counts ─────────────────────── */
  const summary = useMemo(() => {
    const total = pageData.totalElements || 0;
    const unread = activities.filter((a) => !a.read).length;
    const github = activities.filter((a) => {
      const s = (a.sourceName || '').toLowerCase();
      const c = (a.category || '').toLowerCase();
      return s.includes('github') || c === 'developer';
    }).length;
    const email = activities.filter((a) => {
      const s = (a.sourceName || '').toLowerCase();
      const c = (a.category || '').toLowerCase();
      return s.includes('mail') || s.includes('gmail') || c === 'communication';
    }).length;
    const calendar = activities.filter((a) => {
      const s = (a.sourceName || '').toLowerCase();
      const c = (a.category || '').toLowerCase();
      return s.includes('calendar') || c === 'calendar';
    }).length;
    return { total, unread, github, email, calendar };
  }, [activities, pageData.totalElements]);

  /* ── grouped activities ─────────────────────────── */
  const groupedActivities = useMemo(() => {
    const groups = {};
    activities.forEach((a) => {
      const g = getDateGroup(a.occurredAt);
      if (!groups[g]) groups[g] = [];
      groups[g].push(a);
    });
    return GROUP_ORDER.filter((g) => groups[g]?.length).map((g) => ({
      label: g,
      items: groups[g],
    }));
  }, [activities]);

  /* ── action handlers (unchanged logic) ──────────── */
  const handleToggleRead = async (id, isRead, { automatic = false } = {}) => {
    try {
      await activityService.markAsRead(id, isRead);
      setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, read: isRead } : a)));
      if (selectedActivity?.id === id) setSelectedActivity((prev) => ({ ...prev, read: isRead }));
      if (!automatic) showToast(`Marked as ${isRead ? 'read' : 'unread'}`, 'success');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleToggleImportant = async (id, isImportant) => {
    try {
      await activityService.markAsImportant(id, isImportant);
      setActivities((prev) => prev.map((a) => (a.id === id ? { ...a, important: isImportant } : a)));
      if (selectedActivity?.id === id) setSelectedActivity((prev) => ({ ...prev, important: isImportant }));
      showToast(`Marked as ${isImportant ? 'important' : 'standard'}`, 'success');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleArchive = async (id, isArchived) => {
    try {
      await activityService.archiveActivity(id, isArchived);
      setActivities((prev) => prev.filter((a) => a.id !== id));
      setSelectedActivity(null);
      showToast('Activity archived', 'success');
    } catch (e) { showToast(e.message, 'error'); }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await activityService.deleteActivity(deleteId);
      setActivities((prev) => prev.filter((a) => a.id !== deleteId));
      if (selectedActivity?.id === deleteId) setSelectedActivity(null);
      showToast('Activity permanently deleted', 'success');
    } catch (e) { showToast(e.message, 'error'); }
    finally { setDeleteId(null); }
  };

  const handleMarkAllRead = async () => {
    try {
      await activityService.markAllAsRead();
      setActivities((prev) => prev.map((a) => ({ ...a, read: true })));
      showToast('All activities marked as read', 'success');
    } catch (e) { showToast(e.message, 'error'); }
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

  const toggleGroup = (label) => {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const sourcePills = [
    { label: 'All', category: '', source: '' },
    { label: 'GitHub', category: 'developer', source: '', icon: <Code2 size={13} /> },
    { label: 'Gmail', category: '', source: 'Gmail', icon: <Mail size={13} /> },
    { label: 'Calendar', category: 'calendar', source: '', icon: <Calendar size={13} /> },
  ];

  /* ── render ─────────────────────────────────────── */
  return (
    <div className="act-page">
      {/* ── Header ─────────────────────────────────── */}
      <header className="act-header">
        <div className="act-header-left">
          <div className="act-header-icon">
            <Layers size={22} />
          </div>
          <div>
            <h1 className="act-header-title">Activity</h1>
            <p className="act-header-desc">
              Stay updated with all your connected services and latest events.
            </p>
            <span className="act-header-count">Total activities: {pageData.totalElements}</span>
          </div>
        </div>
        <button className="act-mark-all-btn" onClick={handleMarkAllRead}>
          <CheckCheck size={15} />
          <span>Mark All as Read</span>
        </button>
      </header>

      {/* ── Summary Cards ──────────────────────────── */}
      <section className="act-summary-row">
        {[
          { label: 'Total Updates', count: summary.total, icon: <Grid3X3 size={18} />, color: 'var(--accent)' },
          { label: 'Unread Updates', count: summary.unread, icon: <Mail size={18} />, color: 'var(--violet)' },
          { label: 'GitHub Updates', count: summary.github, icon: <Code2 size={18} />, color: 'var(--text-primary)' },
          { label: 'Email Updates', count: summary.email, icon: <Mail size={18} />, color: '#ea4335' },
          { label: 'Calendar Updates', count: summary.calendar, icon: <Calendar size={18} />, color: 'var(--teal)' },
        ].map((card) => (
          <div key={card.label} className="act-summary-card">
            <div className="act-summary-icon" style={{ color: card.color }}>{card.icon}</div>
            <div className="act-summary-info">
              <span className="act-summary-label">{card.label}</span>
              <span className="act-summary-count">{card.count}</span>
            </div>
          </div>
        ))}
      </section>

      {/* ── Filter Toolbar ─────────────────────────── */}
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

      {/* ── Source Pills ───────────────────────────── */}
      <nav className="act-source-pills" aria-label="Source filters">
        {sourcePills.map((pill) => (
          <button
            key={pill.label}
            className={`act-pill ${selectedCategory === pill.category && selectedSource === pill.source ? 'active' : ''}`}
            onClick={() => {
              setSelectedCategory(pill.category);
              setSelectedSource(pill.source);
              setPageData((p) => ({ ...p, currentPage: 0 }));
            }}
          >
            {pill.icon}
            {pill.label}
          </button>
        ))}
      </nav>

      {/* ── Grouped Activity Feed ──────────────────── */}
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
        <div className="act-groups">
          {groupedActivities.map((group) => (
            <section key={group.label} className="act-group">
              <div className="act-group-header" onClick={() => toggleGroup(group.label)}>
                <div className="act-group-left">
                  <span className="act-group-dot" />
                  <h3 className="act-group-title">{group.label}</h3>
                </div>
                <div className="act-group-right">
                  <span className="act-group-count">{group.items.length} activities</span>
                  {collapsedGroups[group.label] ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </div>
              </div>

              {!collapsedGroups[group.label] && (
                <div className="act-group-body">
                  {group.items.map((activity) => (
                    <ActivityCard
                      key={activity.id}
                      activity={activity}
                      onSelect={(item) => setSelectedActivity(item)}
                      onToggleRead={handleToggleRead}
                      onToggleImportant={handleToggleImportant}
                      onArchive={handleArchive}
                      onCreateTask={(item) =>
                        navigate('/tasks', {
                          state: {
                            prefillTitle: item.title,
                            category: item.category === 'developer' ? 'Developer' : 'Personal',
                          },
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          ))}

          {/* Pagination */}
          <div className="act-pagination">
            <span className="act-pagination-info">
              Page {pageData.currentPage + 1} of {pageData.totalPages || 1}
            </span>
            <div className="act-pagination-btns">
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

      {/* Confirm Delete */}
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
