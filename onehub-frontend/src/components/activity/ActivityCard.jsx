import React from 'react';
import {
  Mail,
  Calendar,
  Code2,
  ShoppingBag,
  Globe,
  Share2,
  FolderOpen,
  CheckCircle2,
  Circle,
  Star,
  Archive,
  ExternalLink,
  Tag,
  CheckSquare,
} from 'lucide-react';

export const ActivityCard = ({
  activity,
  onSelect,
  onToggleRead,
  onToggleImportant,
  onArchive,
  onCreateTask,
}) => {
  const getSourceIcon = (sourceName = '', category = '') => {
    const s = sourceName.toLowerCase();
    const c = category.toLowerCase();

    if (s.includes('github') || c === 'developer') return <Code2 size={15} />;
    if (s.includes('mail') || s.includes('gmail') || c === 'communication') return <Mail size={15} />;
    if (s.includes('calendar') || c === 'calendar') return <Calendar size={15} />;
    if (s.includes('drive') || c === 'files') return <FolderOpen size={15} />;
    if (s.includes('amazon') || c === 'shopping') return <ShoppingBag size={15} />;
    if (s.includes('rss') || c === 'web') return <Globe size={15} />;
    if (s.includes('linkedin') || c === 'social') return <Share2 size={15} />;
    return <Tag size={15} />;
  };

  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div
      className={`activity-card ${!activity.read ? 'unread' : ''} ${activity.important ? 'important' : ''}`}
      onClick={() => onSelect && onSelect(activity)}
    >
      <div className="activity-icon-box">
        {getSourceIcon(activity.sourceName, activity.category)}
      </div>

      <div className="activity-content">
        <div className="activity-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="activity-source">{activity.sourceName}</span>
            <span
              className="badge badge-secondary"
              style={{
                fontSize: '9.5px',
                padding: '1px 5px',
                textTransform: 'capitalize',
              }}
            >
              {activity.category}
            </span>
          </div>
          <span className="activity-time">{formatRelativeTime(activity.occurredAt)}</span>
        </div>

        <div className="activity-title" title={activity.title}>
          {activity.title}
        </div>

        {activity.description && (
          <div className="activity-desc">
            {activity.description}
          </div>
        )}
      </div>

      <div className="activity-actions-bar" onClick={(e) => e.stopPropagation()}>
        {onCreateTask && (
          <button onClick={() => onCreateTask(activity)} className="btn-ghost btn-icon btn-sm" title="Create task from update" aria-label="Create task from update">
            <CheckSquare size={14} color="var(--accent)" />
          </button>
        )}
        {onToggleImportant && (
          <button
            onClick={() => onToggleImportant(activity.id, !activity.important)}
            className="btn-ghost btn-icon btn-sm"
            title={activity.important ? 'Remove from Important' : 'Mark as Important'}
            aria-label="Toggle Important"
          >
            <Star
              size={14}
              color={activity.important ? 'var(--warning)' : 'var(--text-muted)'}
              fill={activity.important ? 'var(--warning)' : 'none'}
            />
          </button>
        )}

        {onToggleRead && (
          <button
            onClick={() => onToggleRead(activity.id, !activity.read)}
            className="btn-ghost btn-icon btn-sm"
            title={activity.read ? 'Mark as Unread' : 'Mark as Read'}
            aria-label="Toggle Read"
          >
            {activity.read ? (
              <CheckCircle2 size={14} color="var(--success)" />
            ) : (
              <Circle size={14} color="var(--accent)" />
            )}
          </button>
        )}

        {onArchive && (
          <button
            onClick={() => onArchive(activity.id, !activity.archived)}
            className="btn-ghost btn-icon btn-sm"
            title="Archive Activity"
            aria-label="Archive Activity"
          >
            <Archive size={13} color="var(--text-muted)" />
          </button>
        )}

        {activity.sourceUrl && (
          <a
            href={activity.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost btn-icon btn-sm"
            title="Open Original Source"
            aria-label="Open Original Source"
          >
            <ExternalLink size={13} color="var(--text-muted)" />
          </a>
        )}
      </div>
    </div>
  );
};

export default ActivityCard;
