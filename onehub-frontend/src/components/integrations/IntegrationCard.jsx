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
      case 'github': return <Code2 size={22} color="var(--accent)" />;
      case 'gmail': return <Mail size={22} color="var(--coral)" />;
      case 'google_calendar': return <Calendar size={22} color="var(--teal)" />;
      case 'google_drive': return <FolderOpen size={22} color="var(--amber)" />;
      case 'telegram': return <MessageSquare size={22} color="var(--accent)" />;
      case 'rss': return <Globe size={22} color="var(--violet)" />;
      case 'linkedin': return <Share2 size={22} color="var(--accent)" />;
      case 'amazon': return <ShoppingBag size={22} color="var(--amber)" />;
      default: return <Globe size={22} color="var(--accent)" />;
    }
  };

  const getStatusBadge = (status = '') => {
    switch (status.toUpperCase()) {
      case 'CONNECTED':
        return <span className="badge badge-success"><CheckCircle2 size={11} /> Connected</span>;
      case 'SYNCING':
        return <span className="badge badge-warning"><RefreshCw size={11} className="animate-spin" /> Syncing</span>;
      case 'DISCONNECTED':
        return <span className="badge badge-secondary">Disconnected</span>;
      case 'REQUIRES_CONFIG':
        return <span className="badge badge-warning"><AlertCircle size={11} /> Needs Setup</span>;
      case 'COMING_SOON':
        return <span className="badge badge-secondary" style={{ opacity: 0.7 }}>Coming Soon</span>;
      case 'ERROR':
        return <span className="badge badge-danger"><AlertCircle size={11} /> Error</span>;
      case 'REAUTH_REQUIRED':
        return <span className="badge badge-danger"><AlertCircle size={11} /> Reconnect Required</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  const isConnected = integration.status === 'CONNECTED' || integration.status === 'SYNCING' || (integration.provider === 'gmail' && integration.status === 'ERROR');
  const isComingSoon = integration.status === 'COMING_SOON';
  const needsRetry = integration.status === 'ERROR' || integration.status === 'REAUTH_REQUIRED' || Boolean(integration.lastError);

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '18px' }}>
      <div>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-sm)',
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
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '5px' }}>
          {integration.displayName}
        </h3>
        <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: '14px' }}>
          {integration.description}
        </p>

        {/* Capabilities Chips */}
        {integration.capabilities && integration.capabilities.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '16px' }}>
            {integration.capabilities.map((cap, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '10.5px',
                  padding: '2px 7px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-xs)',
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
              fontSize: '11px',
              color: 'var(--text-muted)',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Clock size={12} />
            <span>Last synced: {new Date(integration.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        )}

        {integration.providerAccountId && (
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {integration.providerAccountId}
          </div>
        )}

        {integration.lastError && (
          <div
            style={{
              fontSize: '11px',
              color: 'var(--danger)',
              marginBottom: '12px',
              lineHeight: 1.3,
            }}
          >
            Sync needs attention: {integration.lastError}
          </div>
        )}

        <div style={{ display: 'flex', gap: '6px' }}>
          {isConnected ? (
            <>
              {integration.provider === 'gmail' && integration.status !== 'SYNCING' && (
                <button className="btn btn-secondary btn-sm" onClick={() => onConnect(integration)}>Reconnect</button>
              )}
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onSync(integration.provider)}
                disabled={syncing}
                style={{ flex: 1 }}
              >
                <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
                <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => onDisconnect(integration.provider)}
                title="Disconnect integration"
              >
                <Power size={13} />
              </button>
            </>
          ) : integration.provider === 'gmail' ? (
            <button className="btn btn-primary btn-sm" onClick={() => onConnect(integration)} disabled={syncing} style={{ width: '100%' }}>
              {syncing ? 'Connecting...' : needsRetry ? 'Reconnect Gmail' : 'Connect Gmail'}
            </button>
          ) : needsRetry ? (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => onSync(integration.provider)} disabled={syncing} style={{ flex: 1 }}>
                <RefreshCw size={13} className={syncing ? 'animate-spin' : ''}/><span>{syncing ? 'Retrying…' : 'Retry sync'}</span>
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => onConnect(integration)}>Reconnect</button>
            </>
          ) : (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onConnect(integration)}
              disabled={isComingSoon}
              style={{ width: '100%' }}
            >
              {isComingSoon ? 'Coming Soon' : 'Configure & Connect'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegrationCard;
