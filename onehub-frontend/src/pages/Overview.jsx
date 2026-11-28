import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  CheckCircle2,
  Calendar,
  Target,
  Play,
  Pause,
  Plus,
  LayoutGrid,
  FolderOpen,
  Code2,
  Link2,
  CheckSquare,
  FileText,
  ChevronRight,
  ChevronLeft,
  Star,
  Bookmark,
  Globe,
  Video,
  Clock,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import dashboardService from '../services/dashboardService';
import activityService from '../services/activityService';
import integrationService from '../services/integrationService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const TASKS_STORAGE_KEY = 'onehub_tasks_v1';

const readStoredTasks = () => {
  try {
    return JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const gmailSnapshot = (items = [], count = 0) => JSON.stringify({
  count,
  items: items.map((item) => [item.id, item.title, item.description, item.occurredAt, item.read, item.archived, item.important]),
});

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
};

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return 'Recently';
  try {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    if (hrs < 24) return `${hrs} h ago`;
    if (days < 7) return `${days} d ago`;
    return new Date(dateStr).toLocaleDateString();
  } catch {
    return '';
  }
};

const getSourceIcon = (sourceName = '', category = '') => {
  const s = sourceName.toLowerCase();
  const c = category.toLowerCase();
  if (s.includes('github') || c === 'developer') return <Code2 size={15} />;
  if (s.includes('mail') || s.includes('gmail') || c === 'communication') return <Mail size={15} />;
  if (s.includes('calendar') || c === 'calendar') return <Calendar size={15} />;
  return <Globe size={15} />;
};

export const Overview = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Dashboard API state
  const [summary, setSummary] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [gmailActivities, setGmailActivities] = useState([]);
  const [gmailActivityCount, setGmailActivityCount] = useState(0);
  const lastGmailSyncRef = useRef(null);
  const gmailSnapshotRef = useRef(null);
  const refreshDashboardRef = useRef(null);
  const [importantActivities, setImportantActivities] = useState([]);
  const [calendarActivities, setCalendarActivities] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Unified Inbox tab state
  const [inboxTab, setInboxTab] = useState('all');

  // Focus timer state (25 min = 1500s)
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);

  // Today Plan selected date
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  // My Tasks state (synced with localStorage used by TasksPage)
  const [tasks, setTasks] = useState(readStoredTasks);
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    fetchDashboardData();
    const handleUpdate = () => fetchDashboardData();
    window.addEventListener('activity-updated', handleUpdate);
    return () => window.removeEventListener('activity-updated', handleUpdate);
  }, []);

  useEffect(() => {
    const pollGmailSync = async () => {
      if (document.hidden) return;
      try {
        const response = await integrationService.getGmailStatus();
        const status = response?.data;
        const lastSyncedAt = status?.lastSyncedAt || null;
        if (lastSyncedAt && lastSyncedAt !== lastGmailSyncRef.current) {
          lastGmailSyncRef.current = lastSyncedAt;
          const activitiesResponse = await activityService.getActivities({ source: 'Gmail', size: 10, sort: 'occurredAt,desc' });
          const activities = activitiesResponse?.data?.content || [];
          const count = activitiesResponse?.data?.totalElements || 0;
          if (gmailSnapshot(activities, count) !== gmailSnapshotRef.current) {
            refreshDashboardRef.current?.(true);
          }
        }
        if (lastSyncedAt) lastGmailSyncRef.current = lastSyncedAt;
      } catch {
        // Keep the dashboard usable if the status endpoint is temporarily unavailable.
      }
    };

    const intervalId = window.setInterval(pollGmailSync, 10000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!focusRunning) return undefined;
    const id = setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          showToast('Focus session complete!', 'success');
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [focusRunning, showToast]);

  const fetchDashboardData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [summaryRes, recentRes, importantRes, calRes, intRes, gmailRes] = await Promise.allSettled([
        dashboardService.getSummary(),
        dashboardService.getRecentActivities(),
        dashboardService.getImportant(),
        activityService.getActivities({ category: 'calendar', size: 10, sort: 'occurredAt,asc' }),
        integrationService.getIntegrations(),
        activityService.getActivities({ source: 'Gmail', size: 10, sort: 'occurredAt,desc' }),
      ]);

      if (summaryRes.status === 'fulfilled' && summaryRes.value?.data) {
        setSummary(summaryRes.value.data);
      }
      if (recentRes.status === 'fulfilled' && recentRes.value?.data) {
        setRecentActivities(recentRes.value.data);
      }
      if (gmailRes.status === 'fulfilled' && gmailRes.value?.data) {
        const gmailItems = gmailRes.value.data.content || [];
        const gmailCount = gmailRes.value.data.totalElements || 0;
        gmailSnapshotRef.current = gmailSnapshot(gmailItems, gmailCount);
        setGmailActivities(gmailItems);
        setGmailActivityCount(gmailCount);
      }
      if (importantRes.status === 'fulfilled' && importantRes.value?.data) {
        setImportantActivities(importantRes.value.data);
      }
      if (calRes.status === 'fulfilled' && calRes.value?.data?.content) {
        setCalendarActivities(calRes.value.data.content);
      }
      if (intRes.status === 'fulfilled' && intRes.value?.data) {
        setIntegrations(intRes.value.data);
        const gmailIntegration = intRes.value.data.find((item) => item.provider === 'gmail');
        if (gmailIntegration?.lastSyncedAt) lastGmailSyncRef.current = gmailIntegration.lastSyncedAt;
      }
    } catch (err) {
      if (!silent) showToast(err.message || 'Failed to fetch dashboard data', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  };
  refreshDashboardRef.current = fetchDashboardData;

  // Activity actions
  const handleToggleRead = async (id, isRead, { automatic = false } = {}) => {
    try {
      await activityService.markAsRead(id, isRead);
      setRecentActivities((prev) => prev.map((item) => item.id === id ? { ...item, read: isRead } : item));
      setGmailActivities((prev) => prev.map((item) => item.id === id ? { ...item, read: isRead } : item));
      setImportantActivities((prev) => prev.map((item) => item.id === id ? { ...item, read: isRead } : item));
      setSelectedActivity((prev) => prev?.id === id ? { ...prev, read: isRead } : prev);
      refreshDashboardRef.current?.(true);
      if (!automatic) showToast(`Activity marked as ${isRead ? 'read' : 'unread'}`, 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const openActivity = (item) => {
    setSelectedActivity(item);
  };

  const handleToggleImportant = async (id, isImportant) => {
    try {
      await activityService.markAsImportant(id, isImportant);
      fetchDashboardData();
      if (selectedActivity?.id === id) setSelectedActivity((p) => ({ ...p, important: isImportant }));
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

  // Task helpers
  const persistTasks = (next) => {
    setTasks(next);
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(next));
  };

  const handleToggleTask = (id) => {
    persistTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const item = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: newTaskTitle.trim(),
      dueDate: new Date().toISOString().slice(0, 10),
      priority: 'Normal',
      category: 'Personal',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    persistTasks([item, ...tasks]);
    setNewTaskTitle('');
    setAddingTask(false);
  };

  const pendingTasksCount = useMemo(() => tasks.filter((t) => !t.completed).length, [tasks]);

  // Unified Inbox filtered list & counts
  const inboxCounts = useMemo(() => {
    const gh = recentActivities.filter(
      (a) => (a.sourceName || '').toLowerCase().includes('github') || a.category === 'developer'
    ).length;
    const em = recentActivities.filter(
      (a) => (a.sourceName || '').toLowerCase().includes('gmail')
    ).length;
    const cal = recentActivities.filter(
      (a) => (a.sourceName || '').toLowerCase().includes('calendar') || a.category === 'calendar'
    ).length;
    return { all: recentActivities.length, github: gh, email: Math.max(em, gmailActivityCount), calendar: cal };
  }, [recentActivities, gmailActivityCount]);

  const filteredInbox = useMemo(() => {
    if (inboxTab === 'email') return gmailActivities.slice(0, 4);
    return recentActivities.filter((a) => {
      const s = (a.sourceName || '').toLowerCase();
      if (inboxTab === 'github') return s.includes('github') || a.category === 'developer';
      if (inboxTab === 'calendar') return s.includes('calendar') || a.category === 'calendar';
      return true;
    }).slice(0, 4);
  }, [recentActivities, gmailActivities, inboxTab]);

  // 5-day week strip around selectedDate
  const weekDays = useMemo(() => {
    const days = [];
    for (let offset = -3; offset <= 1; offset += 1) {
      const d = new Date(selectedDate);
      d.setDate(selectedDate.getDate() + offset);
      days.push(d);
    }
    return days;
  }, [selectedDate]);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const firstName = user?.fullName ? user.fullName.split(' ')[0] : 'Karthi';

  const workShortcuts = [
    { label: 'Calendar', sub: 'Plan & schedule', icon: Calendar, tone: 'tone-orange', to: '/calendar' },
    { label: 'Files', sub: 'Your digital assets', icon: FolderOpen, tone: 'tone-purple', to: '/category/files' },
    { label: 'Developer', sub: 'Code, build & deploy', icon: Code2, tone: 'tone-green', to: '/category/developer' },
    { label: 'Integrations', sub: 'Connect your tools', icon: Link2, tone: 'tone-blue', to: '/integrations' },
    { label: 'Tasks', sub: 'To-dos & reminders', icon: CheckSquare, tone: 'tone-violet', to: '/tasks' },
    { label: 'Notes', sub: 'Quick notes', icon: FileText, tone: 'tone-amber', to: '/activities' },
  ];

  const displayedIntegrations = useMemo(() => {
    if (integrations.length > 0) return integrations.slice(0, 3);
    return [
      { provider: 'github', displayName: 'GitHub', status: 'DISCONNECTED' },
      { provider: 'gmail', displayName: 'Email', status: 'DISCONNECTED' },
      { provider: 'google_calendar', displayName: 'Calendar', status: 'DISCONNECTED' },
    ];
  }, [integrations]);

  return (
    <div className="ov-page">
      {/* 1. TOP ROW: Hero Banner + Right Stats & Focus */}
      <section className="ov-top-row">
        <div className="ov-hero-card">
          <div className="ov-hero-content">
            <div className="ov-hero-eyebrow">DASHBOARD</div>
            <h1 className="ov-hero-title">
              {getGreeting()}
              <br />
              <span>{firstName} 👋</span>
            </h1>
            <p className="ov-hero-subtitle">
              Track, organize, and stay in flow with OneHub.
            </p>
            <div className="ov-hero-actions">
              <button
                type="button"
                className="ov-hero-cta"
                onClick={() => window.dispatchEvent(new CustomEvent('onehub:create-activity'))}
              >
                <Plus size={14} />
                <span>New Activity</span>
              </button>
              <button
                type="button"
                className="ov-hero-play-btn"
                onClick={() => setFocusRunning((r) => !r)}
                title={focusRunning ? 'Pause Focus Timer' : 'Start Focus Timer'}
                aria-label="Toggle Focus Timer"
              >
                {focusRunning ? <Pause size={14} /> : <Play size={14} />}
              </button>
            </div>
          </div>

          <div className="ov-hero-art" aria-hidden="true">
            <div className="ov-hero-wave" />
            <div className="ov-hero-wave-2" />
            <div className="ov-hero-glass-card">
              <div className="ov-hero-glass-diamond" />
            </div>
          </div>
        </div>

        <div className="ov-right-top">
          <div className="ov-kpi-row">
            <button type="button" className="ov-kpi-card" onClick={() => navigate('/unread')}>
              <div className="ov-kpi-icon">
                <Mail size={17} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="ov-kpi-value">{summary?.unreadActivities ?? 0}</div>
                <div className="ov-kpi-label">Unread Updates</div>
              </div>
            </button>

            <button type="button" className="ov-kpi-card" onClick={() => navigate('/tasks')}>
              <div className="ov-kpi-icon">
                <CheckCircle2 size={17} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="ov-kpi-value">{pendingTasksCount}</div>
                <div className="ov-kpi-label">Pending Tasks</div>
              </div>
            </button>

            <button type="button" className="ov-kpi-card" onClick={() => navigate('/calendar')}>
              <div className="ov-kpi-icon">
                <Calendar size={17} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="ov-kpi-value">{calendarActivities.length}</div>
                <div className="ov-kpi-label">Today&apos;s Events</div>
              </div>
            </button>
          </div>

          <div className="ov-focus-card">
            <div className="ov-focus-left">
              <div className="ov-focus-icon">
                <Target size={19} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="ov-focus-title">Today&apos;s Focus</div>
                <div className="ov-focus-sub">
                  {focusRunning ? 'Focus session in progress' : 'Deep work · 25 minutes'}
                </div>
              </div>
            </div>

            <div className="ov-focus-right">
              <button
                type="button"
                className="ov-focus-play"
                onClick={() => setFocusRunning((r) => !r)}
                title={focusRunning ? 'Pause' : 'Start Focus'}
                aria-label="Start or pause focus timer"
              >
                {focusRunning ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                className="ov-focus-timer-pill"
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSeconds(25 * 60);
                }}
                title="Click to reset timer"
              >
                {formatTimer(focusSeconds)}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MY WORK SECTION */}
      <section>
        <div className="ov-work-header">
          <h2>My Work</h2>
          <button
            type="button"
            className="ov-customize-btn"
            onClick={() => navigate('/settings')}
          >
            <LayoutGrid size={14} />
            <span>Customize</span>
          </button>
        </div>

        <div className="ov-work-grid">
          {workShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                className={`ov-work-card ${item.tone}`}
                onClick={() => navigate(item.to)}
              >
                <div className="ov-work-icon">
                  <Icon size={16} />
                </div>
                <div className="ov-work-copy">
                  <strong>{item.label}</strong>
                  <small>{item.sub}</small>
                </div>
                <ChevronRight size={14} style={{ flexShrink: 0, opacity: 0.7 }} />
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. MAIN 3-COLUMN ROW: Unified Inbox, Today Plan, My Tasks */}
      <section className="ov-main-grid">
        {/* Column 1: Unified Inbox */}
        <div className="ov-panel">
          <div className="ov-panel-header">
            <div className="ov-panel-title-wrap">
              <div className="ov-panel-icon">
                <Mail size={15} />
              </div>
              <div>
                <h3 className="ov-panel-title">Unified Inbox</h3>
                <p className="ov-panel-sub">All updates from GitHub, Email, and Calendar</p>
              </div>
            </div>
            <button type="button" className="ov-view-all" onClick={() => navigate('/activities')}>
              <span>View All</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="ov-inbox-tabs">
            {[
              { id: 'all', label: `All (${inboxCounts.all})` },
              { id: 'github', label: `GitHub (${inboxCounts.github})` },
              { id: 'email', label: `Gmail (${inboxCounts.email})` },
              { id: 'calendar', label: `Calendar (${inboxCounts.calendar})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`ov-inbox-tab ${inboxTab === tab.id ? 'active' : ''}`}
                onClick={() => setInboxTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSkeleton count={4} height="52px" />
          ) : filteredInbox.length === 0 ? (
            <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
              No updates in this view yet.
            </div>
          ) : (
            <div className="ov-inbox-list">
              {filteredInbox.map((item) => (
                <div
                  key={item.id}
                  className="ov-inbox-row"
                  onClick={() => openActivity(item)}
                >
                  <div className="ov-inbox-source-icon">
                    {getSourceIcon(item.sourceName, item.category)}
                  </div>

                  <div className="ov-inbox-body">
                    <div className="ov-inbox-title">{item.title}</div>
                    <div className="ov-inbox-meta">
                      {item.sourceName} · {formatRelativeTime(item.occurredAt)}
                    </div>
                  </div>

                  <div className="ov-inbox-right" onClick={(e) => e.stopPropagation()}>
                    {item.important ? (
                      <button
                        type="button"
                        onClick={() => handleToggleImportant(item.id, false)}
                        title="Remove from Important"
                        style={{ display: 'flex', alignItems: 'center' }}
                      >
                        <Star size={14} color="var(--accent)" fill="var(--accent)" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleImportant(item.id, true)}
                        title="Mark Important"
                        style={{ display: 'flex', alignItems: 'center' }}
                      >
                        <Star size={14} color="var(--text-muted)" />
                      </button>
                    )}
                    {!item.read && <span className="ov-unread-dot" title="Unread" />}
                    <ChevronRight size={14} color="var(--text-muted)" onClick={() => openActivity(item)} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Today Plan */}
        <div className="ov-panel">
          <div className="ov-panel-header">
            <div className="ov-panel-title-wrap">
              <div className="ov-panel-icon">
                <Calendar size={15} />
              </div>
              <div>
                <h3 className="ov-panel-title">Today Plan</h3>
              </div>
            </div>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {selectedDate.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>

          <div className="ov-plan-timeline">
            {calendarActivities.length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                No scheduled events yet.
                <div style={{ marginTop: '6px' }}>
                  <button
                    type="button"
                    style={{ color: 'var(--accent)', fontSize: '11.5px', fontWeight: 600 }}
                    onClick={() => navigate('/calendar')}
                  >
                    Open Calendar →
                  </button>
                </div>
              </div>
            ) : (
              calendarActivities.slice(0, 3).map((ev, idx) => (
                <button
                  key={ev.id}
                  type="button"
                  className={`ov-plan-item ${idx === 0 ? 'active' : ''}`}
                  onClick={() => setSelectedActivity(ev)}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong>{ev.title}</strong>
                    <small>
                      {new Date(ev.occurredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </small>
                  </div>
                  <Video size={14} color={idx === 0 ? 'var(--accent)' : 'var(--text-muted)'} style={{ flexShrink: 0 }} />
                </button>
              ))
            )}
          </div>

          {/* Mini Week Strip */}
          <div className="ov-week-strip">
            <div className="ov-week-month">
              {selectedDate.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            </div>
            <div className="ov-week-days">
              <button
                type="button"
                className="btn-ghost btn-icon btn-sm"
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() - 1);
                  setSelectedDate(d);
                }}
                aria-label="Previous day"
              >
                <ChevronLeft size={14} />
              </button>
              {weekDays.map((d) => {
                const isSelected = d.toDateString() === selectedDate.toDateString();
                return (
                  <button
                    key={d.toISOString()}
                    type="button"
                    className={`ov-week-day ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedDate(d)}
                  >
                    <span>{d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                    <strong>{d.getDate()}</strong>
                  </button>
                );
              })}
              <button
                type="button"
                className="btn-ghost btn-icon btn-sm"
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() + 1);
                  setSelectedDate(d);
                }}
                aria-label="Next day"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Column 3: My Tasks */}
        <div className="ov-panel">
          <div className="ov-panel-header">
            <div className="ov-panel-title-wrap">
              <div className="ov-panel-icon">
                <CheckCircle2 size={15} />
              </div>
              <div>
                <h3 className="ov-panel-title">My Tasks ({pendingTasksCount})</h3>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ borderRadius: '999px', height: '28px', padding: '0 11px', fontSize: '11.5px' }}
              onClick={() => setAddingTask(true)}
            >
              <Plus size={12} />
              <span>New Task</span>
            </button>
          </div>

          <div className="ov-task-list">
            {tasks.length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                No tasks yet. Add one below to stay on track.
              </div>
            ) : (
              tasks.slice(0, 4).map((task) => (
                <label key={task.id} className="ov-task-row">
                  <div className="ov-task-left">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleTask(task.id)}
                    />
                    <span className={`ov-task-title ${task.completed ? 'done' : ''}`}>
                      {task.title}
                    </span>
                  </div>
                  {task.category && <span className="ov-task-tag">{task.category}</span>}
                </label>
              ))
            )}
          </div>

          {addingTask ? (
            <form onSubmit={handleAddTask} className="ov-inline-task-form">
              <input
                type="text"
                className="form-input"
                placeholder="Task title..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                autoFocus
                style={{ height: '30px', fontSize: '12px' }}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ height: '30px' }}>
                Add
              </button>
            </form>
          ) : (
            <button type="button" className="ov-add-task-btn" onClick={() => setAddingTask(true)}>
              <Plus size={14} />
              <span>Add Task</span>
            </button>
          )}
        </div>
      </section>

      {/* 4. BOTTOM ROW: Saved Items + Integration Status */}
      <section className="ov-bottom-row">
        {/* Left: Saved Items */}
        <div className="ov-panel">
          <div className="ov-panel-header">
            <div className="ov-panel-title-wrap">
              <div className="ov-panel-icon">
                <Bookmark size={15} />
              </div>
              <div>
                <h3 className="ov-panel-title">Saved Items ({importantActivities.length})</h3>
              </div>
            </div>
            <button type="button" className="ov-view-all" onClick={() => navigate('/important')}>
              <span>View All</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {importantActivities.length === 0 ? (
            <div style={{ padding: '14px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
              Star important activities to pin them here.
            </div>
          ) : (
            <div className="ov-mini-cards-grid">
              {importantActivities.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="ov-mini-card"
                  onClick={() => openActivity(item)}
                >
                  <div className="ov-mini-card-left">
                    <div className="ov-inbox-source-icon" style={{ width: '28px', height: '28px' }}>
                      {getSourceIcon(item.sourceName, item.category)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="ov-mini-card-title">{item.title}</div>
                      <div className="ov-mini-card-sub">
                        {item.sourceName} · {formatRelativeTime(item.occurredAt)}
                      </div>
                    </div>
                  </div>
                  <Star size={13} color="var(--accent)" fill="var(--accent)" style={{ flexShrink: 0 }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Integration Status */}
        <div className="ov-panel">
          <div className="ov-panel-header">
            <div className="ov-panel-title-wrap">
              <div className="ov-panel-icon">
                <Link2 size={15} />
              </div>
              <div>
                <h3 className="ov-panel-title">Integration Status</h3>
                <p className="ov-panel-sub">
                  {integrations.filter((i) => i.status === 'CONNECTED').length > 0
                    ? 'All systems operational'
                    : 'Connect your digital channels'}
                </p>
              </div>
            </div>
            <button type="button" className="ov-view-all" onClick={() => navigate('/integrations')}>
              <span>Manage</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="ov-mini-cards-grid">
            {displayedIntegrations.map((intItem) => {
              const isConnected = intItem.status === 'CONNECTED';
              return (
                <button
                  key={intItem.provider}
                  type="button"
                  className="ov-mini-card"
                  onClick={() => navigate('/integrations')}
                >
                  <div className="ov-mini-card-left">
                    <div className="ov-inbox-source-icon" style={{ width: '28px', height: '28px' }}>
                      {getSourceIcon(intItem.provider, intItem.provider)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="ov-mini-card-title">{intItem.displayName}</div>
                      <div className="ov-mini-card-sub">
                        {isConnected && intItem.lastSyncedAt
                          ? `Synced ${formatRelativeTime(intItem.lastSyncedAt)}`
                          : isConnected
                            ? 'Connected'
                            : 'Not connected'}
                      </div>
                    </div>
                  </div>
                  {isConnected ? (
                    <CheckCircle2 size={14} color="var(--success)" style={{ flexShrink: 0 }} />
                  ) : (
                    <Clock size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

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
