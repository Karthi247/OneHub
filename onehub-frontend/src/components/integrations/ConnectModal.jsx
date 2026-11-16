import React, { useState } from 'react';
import Modal from '../common/Modal';
import { useToast } from '../../context/ToastContext';
import integrationService from '../../services/integrationService';
import { Info, ExternalLink } from 'lucide-react';

export const ConnectModal = ({ integration, isOpen, onClose, onSuccess }) => {
  const { showToast } = useToast();
  const [feedUrl, setFeedUrl] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !integration) return null;

  const provider = integration.provider.toLowerCase();

  const handleConnect = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = {
        displayName: integration.displayName,
        config: {},
      };

      if (provider === 'rss') {
        if (!feedUrl.trim()) {
          showToast('Please enter a valid RSS feed URL', 'error');
          setLoading(false);
          return;
        }
        payload.config = { feedUrl: feedUrl.trim() };
        payload.providerAccountId = feedUrl.trim();
      } else if (provider === 'github') {
        if (!accessToken.trim()) {
          showToast('Please enter your GitHub Personal Access Token', 'error');
          setLoading(false);
          return;
        }
        payload.accessToken = accessToken.trim();
      }

      await integrationService.connectIntegration(provider, payload);
      showToast(`${integration.displayName} connected and synchronized successfully!`, 'success');
      onSuccess();
      onClose();
    } catch (error) {
      showToast(error.message || 'Failed to connect integration', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Connect ${integration.displayName}`}>
      <form onSubmit={handleConnect}>
        {/* RSS Configuration */}
        {provider === 'rss' && (
          <div>
            <div
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                marginBottom: '16px',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                display: 'flex',
                gap: '8px',
              }}
            >
              <Info size={18} color="var(--accent)" style={{ flexShrink: 0 }} />
              <div>
                Enter any valid RSS or Atom feed URL (e.g. <code>https://spring.io/blog.atom</code> or <code>https://news.ycombinator.com/rss</code>). OneHub will automatically parse articles and deduplicate items.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Feed URL *</label>
              <input
                type="url"
                className="form-input"
                placeholder="https://example.com/feed.xml"
                value={feedUrl}
                onChange={(e) => setFeedUrl(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {/* GitHub Configuration */}
        {provider === 'github' && (
          <div>
            <div
              style={{
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                marginBottom: '16px',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                display: 'flex',
                gap: '8px',
              }}
            >
              <Info size={18} color="var(--accent)" style={{ flexShrink: 0 }} />
              <div>
                Connect your GitHub account using a Personal Access Token (classic or fine-grained) with <code>repo</code> and <code>read:user</code> scopes. Your token is encrypted with AES-256 before being stored.
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">GitHub Access Token *</label>
              <input
                type="password"
                className="form-input"
                placeholder="ghp_..."
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {/* Google Services Guidance */}
        {(provider === 'gmail' || provider === 'google_calendar' || provider === 'google_drive') && (
          <div>
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-secondary)',
                marginBottom: '18px',
                fontSize: '13px',
                color: 'var(--text-secondary)',
                lineHeight: 1.5,
              }}
            >
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
                Google Cloud OAuth Credentials Required
              </div>
              To activate live Google integrations, configure <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> in the backend <code>.env</code> file. For development, sample demo activities are provided in Demo Mode.
            </div>

            <div className="form-group">
              <label className="form-label">OAuth Bearer / Mock Token (Optional)</label>
              <input
                type="password"
                className="form-input"
                placeholder="ya29...."
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Other Providers */}
        {provider !== 'rss' && provider !== 'github' && !provider.startsWith('google') && (
          <div
            style={{
              padding: '14px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-secondary)',
              marginBottom: '18px',
              fontSize: '13px',
              color: 'var(--text-secondary)',
            }}
          >
            This integration framework is ready. Add your service token or webhook secret below to link your account.
            <div className="form-group" style={{ marginTop: '12px' }}>
              <label className="form-label">API Token / Webhook Secret</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter token..."
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
              />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Connecting...' : 'Connect Service'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ConnectModal;
