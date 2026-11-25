import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity, ArrowRight, BellRing, CalendarDays, ChartNoAxesColumnIncreasing,
  Check, ChevronRight, Code2, ExternalLink, FileStack, LayoutGrid,
  Link2, Maximize2, Pause, Play, Plus, Rss, Sparkles, Star, Timer, X,
} from 'lucide-react';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import dashboardService from '../services/dashboardService';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const WORK_CARDS = [
  { title: 'Calendar', description: 'Plan & schedule', icon: CalendarDays, tone: 'orange', to: '/category/calendar' },
  { title: 'Files', description: 'Your digital assets', icon: FileStack, tone: 'purple', to: '/category/files' },
  { title: 'Developer', description: 'Code, build & deploy', icon: Code2, tone: 'green', to: '/category/developer' },
  { title: 'Integrations', description: 'Connect your tools', icon: Link2, tone: 'blue', to: '/integrations' },
];

export const Overview = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [importantActivities, setImportantActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [filter, setFilter] = useState('All');
  const [seconds, setSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [focusFullscreen, setFocusFullscreen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    const handleUpdate = () => fetchDashboardData();
    window.addEventListener('activity-updated', handleUpdate);
    return () => window.removeEventListener('activity-updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) { setTimerRunning(false); showToast('Focus session complete', 'success'); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryRes, recentRes, importantRes] = await Promise.all([
        dashboardService.getSummary(), dashboardService.getRecentActivities(), dashboardService.getImportant(),
      ]);
      if (summaryRes?.data) setSummary(summaryRes.data);
      if (recentRes?.data) setRecentActivities(recentRes.data);
      if (importantRes?.data) setImportantActivities(importantRes.data);
    } catch (err) {
      showToast(err.message || 'Failed to fetch dashboard metrics', 'error');
    } finally { setLoading(false); }
  };

  const filteredActivities = useMemo(() => {
    if (filter === 'Unread') return recentActivities.filter((item) => !item.read);
    if (filter === 'Important') return recentActivities.filter((item) => item.important);
    return recentActivities;
  }, [filter, recentActivities]);

  const handleToggleRead = async (id, isRead) => {
    try { await activityService.markAsRead(id, isRead); fetchDashboardData(); if (selectedActivity?.id === id) setSelectedActivity((prev) => ({ ...prev, read: isRead })); showToast(`Activity marked as ${isRead ? 'read' : 'unread'}`, 'success'); }
    catch (e) { showToast(e.message, 'error'); }
  };
  const handleToggleImportant = async (id, isImportant) => {
    try { await activityService.markAsImportant(id, isImportant); fetchDashboardData(); if (selectedActivity?.id === id) setSelectedActivity((prev) => ({ ...prev, important: isImportant })); showToast(`Activity marked as ${isImportant ? 'important' : 'normal'}`, 'success'); }
    catch (e) { showToast(e.message, 'error'); }
  };
  const handleArchive = async (id, isArchived) => {
    try { await activityService.archiveActivity(id, isArchived); fetchDashboardData(); setSelectedActivity(null); showToast('Activity archived', 'success'); }
    catch (e) { showToast(e.message, 'error'); }
  };
  const handleDelete = async (id) => {
    try { await activityService.deleteActivity(id); fetchDashboardData(); setSelectedActivity(null); showToast('Activity deleted', 'success'); }
    catch (e) { showToast(e.message, 'error'); }
  };

  const hour = new Date().getHours();
  const salutation = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const displayName = user?.fullName?.split(' ')[0] || 'there';
  const timeDisplay = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
  const insightValues = Object.values(summary?.categoryDistribution || {}).filter((value) => Number(value) > 0).slice(0, 8);
  const insightMax = Math.max(...insightValues.map(Number), 1);

  return (
    <div className="dashboard-page">
      <div className="dashboard-grid">
        <div className="dashboard-main-column">
          <section className="dashboard-hero">
            <div className="hero-copy">
              <p className="hero-eyebrow"><Sparkles size={14} /> YOUR WORKSPACE</p>
              <h1>{salutation},<br /><span>{displayName}</span></h1>
              <p className="hero-description">Your digital workspace to track, organize,<br className="desktop-break" /> and stay in flow.</p>
              <button className="btn btn-primary hero-action" onClick={() => window.dispatchEvent(new CustomEvent('onehub:create-activity'))}><Plus size={16} /> New Activity</button>
            </div>
            <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-diamond"><span /></div></div>
            <div className="hero-date"><CalendarDays size={15} /> {today}</div>
          </section>
          <section className="work-section">
            <div className="section-heading"><div><span className="section-kicker">YOUR SPACE</span><h2>My Work</h2></div><button className="text-action" onClick={() => navigate('/settings')}><LayoutGrid size={15} /> Customize</button></div>
            <div className="work-grid">{WORK_CARDS.map(({ title, description, icon: Icon, tone, to }) => <button className={`work-card work-${tone}`} key={title} onClick={() => navigate(to)}><span className="work-icon"><Icon size={21} /></span><span className="work-copy"><strong>{title}</strong><small>{description}</small></span><span className="work-arrow"><ArrowRight size={15} /></span></button>)}</div>
          </section>

          <section className="activity-panel">
            <div className="section-heading activity-heading"><div className="heading-icon"><Activity size={19} /></div><div><span className="section-kicker">FROM YOUR CONNECTED TOOLS</span><h2>Activity Stream</h2></div><div className="activity-tabs" role="tablist" aria-label="Filter activities">{['All', 'Unread', 'Important'].map((tab) => <button key={tab} role="tab" aria-selected={filter === tab} className={filter === tab ? 'selected' : ''} onClick={() => setFilter(tab)}>{tab}</button>)}</div></div>
            {loading ? <LoadingSkeleton count={3} height="68px" /> : filteredActivities.length === 0 ? <EmptyState title={filter === 'All' ? 'No recent activities' : `No ${filter.toLowerCase()} activities`} description="Connect an integration like RSS or GitHub to stream activity into OneHub." action={<button className="btn btn-primary btn-sm" onClick={() => navigate('/integrations')}>Explore Integrations</button>} /> : <div className="activity-list">{filteredActivities.map((activity, index) => <div className="activity-row" key={activity.id}><span className={`timeline-dot ${index === 0 ? 'current' : ''}`} /><ActivityCard activity={activity} onSelect={(item) => setSelectedActivity(item)} onToggleRead={handleToggleRead} onToggleImportant={handleToggleImportant} onArchive={handleArchive} /></div>)}</div>}
            <button className="activity-footer" onClick={() => navigate('/activities')}>View all activity <ArrowRight size={15} /></button>
          </section>
        </div>

        <aside className="dashboard-widgets">
          <section className="widget plan-widget"><div className="widget-heading"><CalendarDays size={18} /><h2>Today's Plan</h2><span>{today}</span></div><div className="plan-empty"><div className="plan-check"><Check size={14} /></div><p>Your schedule, all in one place</p><button onClick={() => navigate('/category/calendar')}>Open calendar <ArrowRight size={13} /></button></div></section>
          <section className="widget focus-widget">
            <div className="widget-heading"><Timer size={19} className="focus-icon" /><h2>Focus</h2><span className="focus-status">{timerRunning ? 'IN SESSION' : 'READY'}</span></div>
            <div className="focus-timer">
              <svg viewBox="0 0 160 160" aria-hidden="true"><circle className="timer-track" cx="80" cy="80" r="68" /><circle className="timer-progress" cx="80" cy="80" r="68" style={{ strokeDashoffset: `${107 + 320 * (1 - seconds / 1500)}` }} /></svg>
              <div className="timer-label"><strong>{timeDisplay}</strong><span>Deep Work</span></div>
            </div>
            <div className="focus-controls">
              <button className="focus-play" aria-label={timerRunning ? 'Pause focus timer' : 'Start focus timer'} onClick={() => { if (seconds === 0) setSeconds(25 * 60); setTimerRunning((running) => !running); }}>{timerRunning ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button>
              <button className="focus-reset" onClick={() => { setTimerRunning(false); setSeconds(25 * 60); }}>Reset</button>
            </div>
            <button className="focus-fullscreen-trigger" onClick={() => setFocusFullscreen(true)} aria-label="Open focus timer fullscreen" title="Open fullscreen timer"><Maximize2 size={15} /></button>
          </section>
          <section id="activity-insights" className="widget insights-widget"><div className="widget-heading"><ChartNoAxesColumnIncreasing size={19} className="insight-icon" /><h2>Activity Insights</h2><button className="widget-link" onClick={() => navigate('/activities')} aria-label="View activity insights"><ChevronRight size={18} /></button></div>{insightValues.length ? <div className="insight-chart" aria-label="Activity counts by category">{insightValues.map((value, i) => <span key={i} style={{ height: `${Math.max(12, (Number(value) / insightMax) * 100)}%` }} />)}</div> : <p className="widget-empty insight-chart-empty">Category activity will appear here when available.</p>}<div className="insight-total"><strong>{summary?.totalActivities ?? '—'}</strong><span>Total activities</span></div><div className="insight-foot"><span><BellRing size={13} /> {summary?.unreadActivities ?? 0} unread</span><button onClick={() => navigate('/activities')}>See activity <ArrowRight size={13} /></button></div></section>
          <section className="widget highlights-widget"><div className="widget-heading"><Star size={17} className="focus-icon" /><h2>Important</h2><button className="widget-link" onClick={() => navigate('/important')} aria-label="View important activities"><ExternalLink size={15} /></button></div>{importantActivities.length ? importantActivities.slice(0, 2).map((item) => <button className="highlight-item" key={item.id} onClick={() => setSelectedActivity(item)}><Rss size={14} /><span>{item.title}</span></button>) : <p className="widget-empty">Important items you save will appear here.</p>}</section>
        </aside>
      </div>
      {focusFullscreen && (
        <div className="focus-fullscreen-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFocusFullscreen(false); }}>
          <section className="focus-fullscreen-panel" role="dialog" aria-modal="true" aria-labelledby="focus-fullscreen-title">
            <button className="focus-fullscreen-close" onClick={() => setFocusFullscreen(false)} aria-label="Close fullscreen timer" title="Close"><X size={21} /></button>
            <div className="widget-heading focus-fullscreen-heading"><Timer size={22} className="focus-icon" /><h2 id="focus-fullscreen-title">Focus</h2><span className="focus-status">{timerRunning ? 'IN SESSION' : 'READY'}</span></div>
            <div className="focus-timer focus-timer-large">
              <svg viewBox="0 0 160 160" aria-hidden="true"><circle className="timer-track" cx="80" cy="80" r="68" /><circle className="timer-progress" cx="80" cy="80" r="68" style={{ strokeDashoffset: `${107 + 320 * (1 - seconds / 1500)}` }} /></svg>
              <div className="timer-label"><strong>{timeDisplay}</strong><span>Deep Work</span></div>
            </div>
            <div className="focus-controls focus-fullscreen-controls">
              <button className="focus-play focus-play-large" aria-label={timerRunning ? 'Pause focus timer' : 'Start focus timer'} onClick={() => { if (seconds === 0) setSeconds(25 * 60); setTimerRunning((running) => !running); }}>{timerRunning ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}</button>
              <button className="focus-reset" onClick={() => { setTimerRunning(false); setSeconds(25 * 60); }}>Reset</button>
            </div>
          </section>
        </div>
      )}
      <ActivityDetailDrawer activity={selectedActivity} isOpen={!!selectedActivity} onClose={() => setSelectedActivity(null)} onToggleRead={handleToggleRead} onToggleImportant={handleToggleImportant} onArchive={handleArchive} onDelete={handleDelete} />
    </div>
  );
};

export default Overview;
