import React, { useEffect, useState } from 'react';
import { Search, Layers } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import activityService from '../services/activityService';
import { useToast } from '../context/ToastContext';
import ActivityCard from '../components/activity/ActivityCard';
import ActivityDetailDrawer from '../components/activity/ActivityDetailDrawer';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import PageBackButton from '../components/common/PageBackButton';

const SOURCES = [['All', ''], ['GitHub', 'github'], ['Email', 'communication'], ['Calendar', 'calendar']];

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const { showToast } = useToast();
  const [query, setQuery] = useState(params.get('q') || '');
  const [source, setSource] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState(null);

  const markRead = async (id, isRead, { automatic = false } = {}) => {
    try {
      await activityService.markAsRead(id, isRead);
      setResults((prev) => prev.map((item) => item.id === id ? { ...item, read: isRead } : item));
      setSelected((prev) => prev?.id === id ? { ...prev, read: isRead } : prev);
      if (!automatic) showToast(`Marked as ${isRead ? 'read' : 'unread'}`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not update read status', 'error');
    }
  };

  const search = async (event, sourceOverride = source) => {
    event?.preventDefault();
    if (!query.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    try {
      setLoading(true);
      setSearched(true);
      setParams({ q: query.trim() });
      const response = await activityService.getActivities({
        q: query.trim(), category: sourceOverride || undefined, size: 50, sort: 'occurredAt,desc',
      });
      setResults(response?.data?.content || []);
    } catch (err) {
      showToast(err.message || 'Search could not be completed', 'error');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = params.get('q');
    if (!initial) return;
    setQuery(initial);
    setLoading(true);
    setSearched(true);
    activityService.getActivities({ q: initial, size: 50, sort: 'occurredAt,desc' })
      .then((response) => setResults(response?.data?.content || []))
      .catch((err) => showToast(err.message || 'Search could not be completed', 'error'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="workspace-page">
      <PageBackButton />
      <header className="page-header"><div>
        <h1 className="page-title"><Search size={21} color="var(--accent)" />Search OneHub</h1>
        <p className="page-subtitle">Find updates across your connected activity.</p>
      </div></header>
      <form className="search-page-form" onSubmit={search}>
        <Search size={18} />
        <input className="form-input" placeholder="Search updates, repositories, messages…" value={query} onChange={(event) => setQuery(event.target.value)} />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>
      <nav className="workspace-tabs">
        {SOURCES.map(([label, value]) => <button key={label} className={source === value ? 'active' : ''} onClick={() => {
          setSource(value);
          if (query.trim()) search(undefined, value);
        }}>{label}</button>)}
      </nav>
      {loading ? <LoadingSkeleton count={5} height="72px" /> : results.length ? (
        <div className="workspace-activity-list">{results.map((item) => <ActivityCard key={item.id} activity={item} onSelect={setSelected} />)}</div>
      ) : (
        <EmptyState icon={Layers} title={searched ? 'No matching activity' : 'Search your OneHub activity'} description={searched
          ? 'Try different words or change the source filter. Search currently covers activity records available to OneHub.'
          : 'Search currently queries connected activity records. Tasks and calendar event records are not part of the backend search index.'} />
      )}
      <ActivityDetailDrawer activity={selected} isOpen={!!selected} onClose={() => setSelected(null)} onToggleRead={markRead} />
    </div>
  );
}
