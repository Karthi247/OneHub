import React, { useEffect, useRef } from 'react';
import {
  X,
  Star,
  CheckCircle2,
  Circle,
  Archive,
  Trash2,
  ExternalLink,
  Clock,
  Tag,
  Share2,
} from 'lucide-react';

export const ActivityDetailDrawer = ({
  activity,
  isOpen,
  onClose,
  onToggleRead,
  onToggleImportant,
  onArchive,
  onDelete,
}) => {
  const openedActivityId = useRef(null);

  useEffect(() => {
    if (!isOpen || !activity) {
      openedActivityId.current = null;
      return;
    }
    if (openedActivityId.current === activity.id) return;
    openedActivityId.current = activity.id;
    if (!activity.read && onToggleRead) {
      onToggleRead(activity.id, true, { automatic: true });
    }
  }, [activity, isOpen, onToggleRead]);

  if (!isOpen || !activity) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer">
        {/* Drawer Header */}
        <div
          style={{
            padding: '20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">{activity.sourceName}</span>
            <span className="badge badge-secondary" style={{ textTransform: 'capitalize' }}>
              {activity.category}
            </span>
          </div>

          <button
            onClick={onClose}
            className="btn-ghost btn-sm"
            style={{ padding: '4px', border: 'none', background: 'transparent', cursor: 'pointer' }}
          >
            <X size={20} color="var(--text-secondary)" />
          </button>
        </div>

        {/* Drawer Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              lineHeight: 1.35,
              marginBottom: '16px',
            }}
          >
            {activity.title}
          </h2>

          {/* Timestamps & Metadata */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '14px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '24px',
              fontSize: '12.5px',
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={15} color="var(--accent)" />
              <span>Occurred: <strong>{formatDate(activity.occurredAt)}</strong></span>
            </div>
            {activity.receivedAt && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={15} color="var(--text-muted)" />
                <span>Synchronized: {formatDate(activity.receivedAt)}</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Tag size={15} color="var(--text-muted)" />
              <span>Type: {activity.sourceType || 'Standard'}</span>
            </div>
          </div>

          {/* Full Description */}
          <div style={{ marginBottom: '28px' }}>
            <h4
              style={{
                fontSize: '13px',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--text-muted)',
                marginBottom: '10px',
              }}
            >
              Description & Details
            </h4>
            <div
              style={{
                fontSize: '14px',
                color: 'var(--text-primary)',
                lineHeight: 1.6,
                backgroundColor: 'var(--bg-secondary)',
                padding: '16px',
                borderRadius: 'var(--radius-sm)',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {activity.description || 'No additional description provided for this activity.'}
            </div>
          </div>

          {/* Source Link */}
          {activity.sourceUrl && (
            <div style={{ marginBottom: '24px' }}>
              <a
                href={activity.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
                style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              >
                <ExternalLink size={16} />
                <span>Open in {activity.sourceName}</span>
              </a>
            </div>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div
          style={{
            padding: '18px 24px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => onToggleRead(activity.id, !activity.read)}
              className="btn btn-secondary btn-sm"
              title={activity.read ? 'Mark as Unread' : 'Mark as Read'}
            >
              {activity.read ? <CheckCircle2 size={15} color="var(--success)" /> : <Circle size={15} />}
              <span>{activity.read ? 'Mark Unread' : 'Mark Read'}</span>
            </button>

            <button
              onClick={() => onToggleImportant(activity.id, !activity.important)}
              className="btn btn-secondary btn-sm"
              title={activity.important ? 'Remove from Important' : 'Mark Important'}
            >
              <Star
                size={15}
                color={activity.important ? 'var(--warning)' : 'var(--text-muted)'}
                fill={activity.important ? 'var(--warning)' : 'none'}
              />
              <span>{activity.important ? 'Important' : 'Star'}</span>
            </button>

            <button
              onClick={() => onArchive(activity.id, !activity.archived)}
              className="btn btn-secondary btn-sm"
              title="Archive this activity"
            >
              <Archive size={15} />
              <span>Archive</span>
            </button>
          </div>

          <button
            onClick={() => onDelete(activity.id)}
            className="btn btn-danger btn-sm"
            title="Delete activity permanently"
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default ActivityDetailDrawer;
