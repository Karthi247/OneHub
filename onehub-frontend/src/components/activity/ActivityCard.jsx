import React from 'react';
import {
  Mail, Calendar, Code2, ShoppingBag, Globe, Share2, FolderOpen,
  CheckCircle2, Circle, Star, Archive, ExternalLink, Tag, CheckSquare,
  MoreVertical,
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
    if (s.includes('github') || c === 'developer') return <Code2 size={16} />;
    if (s.includes('mail') || s.includes('gmail') || c === 'communication') return <Mail size={16} />;
    if (s.includes('calendar') || c === 'calendar') return <Calendar size={16} />;
    if (s.includes('drive') || c === 'files') return <FolderOpen size={16} />;
    if (s.includes('amazon') || c === 'shopping') return <ShoppingBag size={16} />;
    if (s.includes('rss') || c === 'web') return <Globe size={16} />;
    if (s.includes('linkedin') || c === 'social') return <Share2 size={16} />;
    return <Tag size={16} />;
  };

  const getSourceColor = (sourceName = '', category = '') => {
    const s = sourceName.toLowerCase();
    const c = category.toLowerCase();
    if (s.includes('github') || c === 'developer') return '#8b5cf6';
    if (s.includes('mail') || s.includes('gmail') || c === 'communication') return '#ea4335';
    if (s.includes('calendar') || c === 'calendar') return '#4285f4';
    return 'var(--accent)';
  };

  const getCategoryBadgeClass = (category = '') => {
    const c = category.toLowerCase();
    if (c === 'developer') return 'act-badge-dev';
    if (c === 'communication') return 'act-badge-email';
    if (c === 'calendar') return 'act-badge-cal';
    return 'act-badge-default';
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
    } catch (e) { return dateStr; }
  };

  const iconColor = getSourceColor(activity.sourceName, activity.category);

  return (
    <div
      className={`act-row ${!activity.read ? 'act-row-unread' : ''}`}
      onClick={() => onSelect && onSelect(activity)}
    >
      {/* Provider icon */}
      <div className="act-row-icon" style={{ color: iconColor, backgroundColor: `${iconColor}18` }}>
        {getSourceIcon(activity.sourceName, activity.category)}
      </div>

      {/* Title + source */}
      <div className="act-row-info">
        <span className="act-row-title">{activity.title}</span>
        <span className="act-row-source">{activity.sourceName}</span>
      </div>

      {/* Category badge */}
      <div className="act-row-category">
        <span className={`act-badge ${getCategoryBadgeClass(activity.category)}`}>
          {activity.category}
        </span>
      </div>

      {/* Description */}
      <div className="act-row-desc">
        {activity.description || ''}
      </div>

      {/* Time + status */}
      <div className="act-row-time">
        {formatRelativeTime(activity.occurredAt)}
      </div>

      {/* Unread dot */}
      {!activity.read && <span className="act-row-dot" />}

      {/* Actions */}
      <div className="act-row-actions" onClick={(e) => e.stopPropagation()}>
        {onToggleImportant && (
          <button
            onClick={() => onToggleImportant(activity.id, !activity.important)}
            className="act-action-btn"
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
            className="act-action-btn"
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
        {activity.sourceUrl && (
          <a
            href={activity.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="act-action-btn"
            title="Open Original Source"
            aria-label="Open Original Source"
          >
            <ExternalLink size={14} color="var(--text-muted)" />
          </a>
        )}
        <button className="act-action-btn" title="More actions" aria-label="More actions">
          <MoreVertical size={14} color="var(--text-muted)" />
        </button>
      </div>
    </div>
  );
};

export default ActivityCard;
