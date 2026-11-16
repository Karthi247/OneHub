import React from 'react';
import {
  Code2,
  Mail,
  Calendar,
  FolderOpen,
  ShoppingBag,
  Globe,
  Share2,
  MessageSquare,
  RefreshCw,
  Power,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export const IntegrationCard = ({
  integration,
  onConnect,
  onDisconnect,
  onSync,
  syncing = false,
}) => {
  const getProviderIcon = (provider = '') => {
    switch (provider.toLowerCase()) {
      case 'github': return <Code2 size={24} color="#5B9CFF" />;
      case 'gmail': return <Mail size={24} color="#F16B75" />;
      case 'google_calendar': return <Calendar size={24} color="#32C98A" />;
      case 'google_drive': return <FolderOpen size={24} color="#F2B84B" />;
      case 'telegram': return <MessageSquare size={24} color="#38BDF8" />;
      case 'rss': return <Globe size={24} color="#A78BFA" />;
      case 'linkedin': return <Share2 size={24} color="#0A66C2" />;
      case 'amazon': return <ShoppingBag size={24} color="#FF9900" />;
      default: return <Globe size={24} color="var(--accent)" />;
    }
  };

  const getStatusBadge = (status = '') => {
    switch (status.toUpperCase()) {
      case 'CONNECTED':
        return <span className="badge badge-success"><CheckCircle2 size={12} /> Connected</span>;
      case 'DISCONNECTED':
        return <span className="badge badge-secondary">Disconnected</span>;
      case 'REQUIRES_CONFIG':
        return <span className="badge badge-warning"><AlertCircle size={12} /> Needs Setup</span>;
      case 'COMING_SOON':
        return <span className="badge badge-secondary" style={{ opacity: 0.7 }}>Coming Soon</span>;
      case 'ERROR':
        return <span className="badge badge-danger"><AlertCircle size={12} /> Sync Error</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  const isConnected = integration.status === 'CONNECTED';
  const isComingSoon = integration.status === 'COMING_SOON';

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {getProviderIcon(integration.provider)}
          </div>
          {getStatusBadge(integration.status)}
        </div>

        {/* Title and Description */}
        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
          {integration.displayName}
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: '16px' }}>
          {integration.description}
        </p>

        {/* Capabilities Chips */}
        {integration.capabilities && integration.capabilities.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '18px' }}>
            {integration.capabilities.map((cap, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '11px',
                  padding: '3px 8px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: '4px',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                }}
              >
                {cap}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Info & Actions */}
      <div>
        {integration.lastSyncedAt && (
          <div
            style={{
              fontSize: '11.5px',
              color: 'var(--text-muted)',
              marginBottom: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Clock size={13} />
            <span>Last synced: {new Date(integration.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        )}

        {integration.lastError && (
          <div
            style={{
              fontSize: '11.5px',
              color: 'var(--danger)',
              marginBottom: '14px',
              lineHeight: 1.3,
            }}
          >
            Error: {integration.lastError}
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px' }}>
          {isConnected ? (
            <>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onSync(integration.provider)}
                disabled={syncing}
                style={{ flex: 1 }}
              >
                <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
                <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => onDisconnect(integration.provider)}
                title="Disconnect integration"
              >
                <Power size={14} />
              </button>
            </>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onConnect(integration)}
              disabled={isComingSoon}
              style={{ width: '100%' }}
            >
              {isComingSoon ? 'In Development' : 'Configure & Connect'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegrationCard;
