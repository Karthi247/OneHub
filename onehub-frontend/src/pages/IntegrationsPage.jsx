import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Boxes, RefreshCw } from 'lucide-react';
import IntegrationCard from '../components/integrations/IntegrationCard';
import ConnectModal from '../components/integrations/ConnectModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import integrationService from '../services/integrationService';
import { useToast } from '../context/ToastContext';
import PageBackButton from '../components/common/PageBackButton';

export const IntegrationsPage = () => {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [syncingProvider, setSyncingProvider] = useState(null);
  const [connectingGmail, setConnectingGmail] = useState(false);

  // Modals state
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [disconnectProvider, setDisconnectProvider] = useState(null);

  const fetchIntegrations = useCallback(async (quiet = false) => {
    try {
      if (!quiet) setLoading(true);
      const res = await integrationService.getIntegrations();
      if (res?.data) {
        setIntegrations(res.data);
      }
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Could not load integration status. Check your connection and retry.');
      showToast(err.message || 'Failed to load integrations directory', 'error');
    } finally {
      if (!quiet) setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { fetchIntegrations(); }, [fetchIntegrations]);

  useEffect(() => {
    const result = searchParams.get('gmail');
    if (!result) return;
    if (result === 'connected') showToast('Gmail connected. Initial sync has started.', 'success');
    else if (result === 'cancelled') showToast('Gmail connection was cancelled.', 'info');
    else showToast('Gmail could not be connected. Check the integration error and reconnect.', 'error');
    const next = new URLSearchParams(searchParams); next.delete('gmail'); setSearchParams(next, { replace: true });
    fetchIntegrations();
  }, [searchParams, setSearchParams, showToast, fetchIntegrations]);

  useEffect(() => {
    const gmail = integrations.find((item) => item.provider === 'gmail');
    if (gmail?.status !== 'SYNCING') return undefined;
    const timer = window.setInterval(() => fetchIntegrations(true), 2500);
    return () => window.clearInterval(timer);
  }, [integrations, fetchIntegrations]);

  const handleConnect = async (integration) => {
    if (integration.provider !== 'gmail') { setSelectedIntegration(integration); return; }
    try {
      setConnectingGmail(true);
      const response = await integrationService.authorizeGmail();
      const url = response?.data?.authorizationUrl;
      if (!url) throw new Error('Could not start Gmail authorization');
      window.location.assign(url);
    } catch (err) {
      showToast(err.message || 'Could not start Gmail authorization', 'error');
      setConnectingGmail(false);
    }
  };

  const handleSync = async (provider) => {
    try {
      setSyncingProvider(provider);
      await integrationService.syncIntegration(provider);
      showToast(`Synchronized ${provider} successfully!`, 'success');
      fetchIntegrations();
    } catch (err) {
      showToast(err.message || `Failed to sync ${provider}`, 'error');
    } finally {
      setSyncingProvider(null);
    }
  };

  const handleDisconnectConfirm = async () => {
    if (!disconnectProvider) return;
    try {
      await integrationService.disconnectIntegration(disconnectProvider);
      showToast(`Disconnected ${disconnectProvider}`, 'success');
      fetchIntegrations();
    } catch (err) {
      showToast(err.message || 'Failed to disconnect', 'error');
    } finally {
      setDisconnectProvider(null);
    }
  };

  return (
    <div>
      <PageBackButton />
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Boxes size={20} color="var(--accent)" />
            <span>Digital Services & Integrations</span>
          </h1>
          <p className="page-subtitle">
            Connect official service APIs to stream live events, pull requests, emails, and RSS feeds into OneHub.
          </p>
        </div>

        <button className="btn btn-secondary btn-sm" onClick={fetchIntegrations} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Status</span>
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          <LoadingSkeleton count={6} height="220px" />
        </div>
      ) : (
        <>
        {loadError && <div className="integration-load-error" role="alert"><span>{loadError}</span><button className="btn btn-secondary btn-sm" onClick={fetchIntegrations}><RefreshCw size={13}/>Retry</button></div>}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '20px',
          }}
        >
          {integrations.map((item) => (
            <IntegrationCard
              key={item.provider}
              integration={item}
              onConnect={handleConnect}
              onDisconnect={(provider) => setDisconnectProvider(provider)}
              onSync={handleSync}
              syncing={syncingProvider === item.provider || (item.provider === 'gmail' && connectingGmail)}
            />
          ))}
        </div>
        </>
      )}

      {/* Connect & Configure Modal */}
      <ConnectModal
        integration={selectedIntegration}
        isOpen={!!selectedIntegration}
        onClose={() => setSelectedIntegration(null)}
        onSuccess={fetchIntegrations}
      />

      {/* Disconnect Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!disconnectProvider}
        onClose={() => setDisconnectProvider(null)}
        onConfirm={handleDisconnectConfirm}
        title="Disconnect Integration"
        message={`Are you sure you want to disconnect ${disconnectProvider}? Your encrypted access tokens will be wiped from OneHub.`}
        confirmText="Disconnect"
        isDanger={true}
      />
    </div>
  );
};

export default IntegrationsPage;
