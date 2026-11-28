import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bell, Check, CheckCircle2, CreditCard, Database, ExternalLink, LayoutDashboard,
  LockKeyhole, LogOut, Moon, Palette, Plug, RefreshCw, ShieldCheck, Sun, UserRound,
} from 'lucide-react';
import settingsService from '../services/settingsService';
import integrationService from '../services/integrationService';
import IntegrationCard from '../components/integrations/IntegrationCard';
import ConnectModal from '../components/integrations/ConnectModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import './settings.css';

const SECTIONS = [
  { id: 'profile', title: 'Profile', description: 'Your personal information', icon: UserRound },
  { id: 'account-security', title: 'Account & Security', description: 'Login, password and sessions', icon: ShieldCheck },
  { id: 'connected-apps', title: 'Connected Apps', description: 'Manage your integrations', icon: Plug },
  { id: 'notifications', title: 'Notifications', description: 'Alerts, reminders and updates', icon: Bell },
  { id: 'appearance', title: 'Appearance', description: 'Theme and display preferences', icon: Palette },
  { id: 'workspace', title: 'Workspace', description: 'Experiences and dashboard options', icon: LayoutDashboard },
  { id: 'plan-billing', title: 'Plan & Billing', description: 'Available plans and billing status', icon: CreditCard },
  { id: 'data-privacy', title: 'Data & Privacy', description: 'Export data and privacy actions', icon: Database },
];

const THEMES = [
  { id: 'light', title: 'Light', description: 'Warm light surfaces', icon: Sun },
  { id: 'dark', title: 'Dark', description: 'Charcoal surfaces', icon: Moon },
  { id: 'system', title: 'System', description: 'Follow this device', icon: RefreshCw },
];

const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';

export default function SettingsPage() {
  const { section } = useParams();
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useToast();
  const { themePreference, appliedTheme, setPreference } = useTheme();
  const activeSection = useMemo(() => SECTIONS.find((item) => item.id === section) || SECTIONS[0], [section]);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [settings, setSettings] = useState({ theme: themePreference, emailNotificationsEnabled: true, pushNotificationsEnabled: false });
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [integrations, setIntegrations] = useState([]);
  const [integrationsLoading, setIntegrationsLoading] = useState(false);
  const [integrationError, setIntegrationError] = useState('');
  const [syncingProvider, setSyncingProvider] = useState(null);
  const [connectingGmail, setConnectingGmail] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState(null);
  const [disconnectProvider, setDisconnectProvider] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (!section) navigate('/settings/profile', { replace: true });
    else if (!SECTIONS.some((item) => item.id === section)) navigate('/settings/profile', { replace: true });
  }, [section, navigate]);

  useEffect(() => {
    setFullName(user?.fullName || '');
    setEmail(user?.email || '');
  }, [user]);

  useEffect(() => {
    let active = true;
    settingsService.getSettings()
      .then((response) => {
        if (!active || !response?.data) return;
        setSettings(response.data);
        if (response.data.theme) setPreference(response.data.theme);
      })
      .catch((error) => showToast(error.message || 'Could not load your settings', 'error'))
      .finally(() => { if (active) setLoadingSettings(false); });
    return () => { active = false; };
  }, []);

  const fetchIntegrations = useCallback(async (quiet = false) => {
    try {
      if (!quiet) setIntegrationsLoading(true);
      const response = await integrationService.getIntegrations();
      if (response?.data) setIntegrations(response.data);
      setIntegrationError('');
    } catch (error) {
      setIntegrationError(error.message || 'Could not load integration status.');
      if (!quiet) showToast(error.message || 'Could not load integrations', 'error');
    } finally {
      if (!quiet) setIntegrationsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (activeSection.id === 'connected-apps') fetchIntegrations();
  }, [activeSection.id, fetchIntegrations]);

  useEffect(() => {
    if (activeSection.id !== 'connected-apps' || !integrations.some((item) => item.status === 'SYNCING')) return undefined;
    const interval = window.setInterval(() => fetchIntegrations(true), 2500);
    return () => window.clearInterval(interval);
  }, [activeSection.id, integrations, fetchIntegrations]);

  const navigateSection = (id) => navigate(`/settings/${id}`);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await settingsService.updateProfile({ fullName, email });
      if (response?.data) updateUser(response.data);
      showToast('Profile saved', 'success');
    } catch (error) {
      showToast(error.message || 'Could not save your profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveNotifications = async (field, value) => {
    const next = { ...settings, [field]: value };
    try {
      const response = await settingsService.updateNotifications(
        field === 'emailNotificationsEnabled' ? value : settings.emailNotificationsEnabled,
        field === 'pushNotificationsEnabled' ? value : settings.pushNotificationsEnabled,
      );
      setSettings(response?.data || next);
      showToast('Notification preference saved', 'success');
    } catch (error) {
      showToast(error.message || 'Could not save notification preference', 'error');
    }
  };

  const saveTheme = async (theme) => {
    const previous = themePreference;
    setSaving(true);
    try {
      const response = await settingsService.updateSettings({ theme });
      setPreference(theme);
      setSettings((current) => ({ ...current, ...(response?.data || {}), theme }));
      showToast(`Theme set to ${theme}`, 'success');
    } catch (error) {
      setPreference(previous);
      showToast(error.message || 'Could not save theme preference', 'error');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    if (password.newPassword !== password.confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setSaving(true);
    try {
      await settingsService.changePassword(password);
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password changed', 'success');
    } catch (error) {
      showToast(error.message || 'Could not change password', 'error');
    } finally {
      setSaving(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await settingsService.exportPrivacyData();
      const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `onehub-data-export-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      showToast('Your data export is ready', 'success');
    } catch (error) {
      showToast(error.message || 'Could not export data', 'error');
    }
  };

  const deleteAccount = async () => {
    try {
      await settingsService.deleteAccount();
      setDeleteDialogOpen(false);
      showToast('Account deleted', 'success');
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      showToast(error.message || 'Could not delete account', 'error');
    }
  };

  const connectIntegration = async (integration) => {
    if (integration.provider !== 'gmail') {
      setSelectedIntegration(integration);
      return;
    }
    try {
      setConnectingGmail(true);
      const response = await integrationService.authorizeGmail();
      const url = response?.data?.authorizationUrl;
      if (!url) throw new Error('Could not start Gmail authorization');
      window.location.assign(url);
    } catch (error) {
      setConnectingGmail(false);
      showToast(error.message || 'Could not connect Gmail', 'error');
    }
  };

  const syncIntegration = async (provider) => {
    try {
      setSyncingProvider(provider);
      await integrationService.syncIntegration(provider);
      await fetchIntegrations(true);
      showToast(`${provider} sync started`, 'success');
    } catch (error) {
      showToast(error.message || `Could not sync ${provider}`, 'error');
    } finally {
      setSyncingProvider(null);
    }
  };

  const disconnectIntegration = async () => {
    if (!disconnectProvider) return;
    try {
      await integrationService.disconnectIntegration(disconnectProvider);
      await fetchIntegrations(true);
      showToast(`${disconnectProvider} disconnected`, 'success');
    } catch (error) {
      showToast(error.message || `Could not disconnect ${disconnectProvider}`, 'error');
    } finally {
      setDisconnectProvider(null);
    }
  };

  const sectionTitle = activeSection.title;
  const sectionDescription = {
    profile: 'Update your personal information and how you appear on OneHub.',
    'account-security': 'Review your account access and manage your password.',
    'connected-apps': 'Connect services and check their current sync health.',
    notifications: 'Manage the notification preferences saved for your account.',
    appearance: 'Choose how OneHub looks on this device.',
    workspace: 'Manage available workspaces and see which preferences are supported.',
    'plan-billing': 'Review available OneHub plans and current billing support.',
    'data-privacy': 'Export your data or permanently delete your account.',
  }[activeSection.id];

  return (
    <div className="settings-page">
      <header className="settings-heading">
        <div className="settings-heading-icon"><ShieldCheck size={27} /></div>
        <div><h1>Settings</h1><p>Manage your account, preferences, integrations and workspace.</p></div>
      </header>

      <div className="settings-layout">
        <nav className="settings-navigation" aria-label="Settings sections">
          {SECTIONS.map(({ id, title, description, icon: Icon }) => (
            <Link
              key={id}
              to={`/settings/${id}`}
              className={`settings-nav-item ${activeSection.id === id ? 'active' : ''}`}
              aria-current={activeSection.id === id ? 'page' : undefined}
            >
              <Icon size={23} />
              <span><strong>{title}</strong><small>{description}</small></span>
            </Link>
          ))}
        </nav>

        <main className="settings-content">
          <div className="settings-content-header">
            <div><h2>{sectionTitle}</h2><p>{sectionDescription}</p></div>
            {activeSection.id === 'profile' && <div className="settings-header-actions">
              <button className="btn btn-secondary" type="button" onClick={() => { setFullName(user?.fullName || ''); setEmail(user?.email || ''); }}>Discard</button>
              <button className="btn btn-primary" type="submit" form="settings-profile-form" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
            </div>}
          </div>

          {activeSection.id === 'profile' && (
            <form id="settings-profile-form" className="settings-section-body" onSubmit={saveProfile}>
              <div className="settings-profile-summary">
                <div className="settings-avatar" aria-hidden="true">{initials(user?.fullName)}</div>
                <div className="settings-profile-meta"><strong>{user?.fullName || 'OneHub user'}</strong><span>{user?.email || 'No email address'}</span><small>{user?.accountStatus || 'Account'}</small></div>
              </div>
              <div className="settings-form-grid">
                <label className="settings-field"><span>Full Name</span><input value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={150} required /></label>
                <label className="settings-field"><span>Email Address</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
              </div>
              <div className="settings-note">The current profile API supports saving your full name and email address. Profile photos, display names, bios, locations, timezones and social links are not supported yet.</div>
              {loadingSettings && <p className="settings-muted">Loading saved preferences…</p>}
            </form>
          )}

          {activeSection.id === 'account-security' && (
            <div className="settings-section-body settings-stack">
              <section className="settings-info-card">
                <div className="settings-card-icon"><ShieldCheck size={21} /></div>
                <div><h3>OneHub account</h3><p>{user?.email || 'Account email unavailable'}</p><small>Linked Google/GitHub login identity details and active sessions are not exposed by the current account API.</small></div>
              </section>
              <form className="settings-subcard" onSubmit={changePassword}>
                <h3><LockKeyhole size={18} /> Change Password</h3>
                <p>Available for accounts that use an OneHub password.</p>
                <div className="settings-form-grid settings-form-grid-single">
                  <label className="settings-field"><span>Current Password</span><input type="password" autoComplete="current-password" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} required /></label>
                  <label className="settings-field"><span>New Password</span><input type="password" autoComplete="new-password" minLength={8} value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} required /></label>
                  <label className="settings-field"><span>Confirm New Password</span><input type="password" autoComplete="new-password" minLength={8} value={password.confirmPassword} onChange={(event) => setPassword({ ...password, confirmPassword: event.target.value })} required /></label>
                </div>
                <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Updating…' : 'Update Password'}</button>
              </form>
              <section className="settings-subcard settings-logout-row"><div><h3>Sign out</h3><p>End your current OneHub session on this device.</p></div><button className="btn btn-secondary" type="button" onClick={async () => { await logout(); navigate('/login', { replace: true }); }}><LogOut size={16} />Log Out</button></section>
            </div>
          )}

          {activeSection.id === 'connected-apps' && (
            <div className="settings-section-body">
              {integrationError && <div className="settings-error" role="alert">{integrationError}<button className="btn btn-secondary btn-sm" onClick={() => fetchIntegrations()}>Retry</button></div>}
              {integrationsLoading ? <div className="settings-integration-grid">{[0, 1, 2].map((item) => <div className="settings-loading-card" key={item} />)}</div> : integrations.filter((item) => ['github', 'gmail', 'google_calendar'].includes(item.provider)).length === 0 ? (
                <div className="settings-note">No integration status is available from the backend right now.<button className="btn btn-secondary btn-sm" onClick={() => fetchIntegrations()}>Retry</button></div>
              ) : (
                <div className="settings-integration-grid">
                  {integrations.filter((item) => ['github', 'gmail', 'google_calendar'].includes(item.provider)).map((item) => (
                    <IntegrationCard key={item.provider} integration={item} onConnect={connectIntegration} onDisconnect={setDisconnectProvider} onSync={syncIntegration} syncing={syncingProvider === item.provider || (item.provider === 'gmail' && connectingGmail)} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection.id === 'notifications' && (
            <div className="settings-section-body settings-stack">
              {loadingSettings ? <p className="settings-muted">Loading saved preferences…</p> : <>
                <label className="settings-toggle-row"><span><strong>Email notifications</strong><small>Saved account preference for email notifications.</small></span><input type="checkbox" checked={!!settings.emailNotificationsEnabled} onChange={(event) => saveNotifications('emailNotificationsEnabled', event.target.checked)} /></label>
                <label className="settings-toggle-row"><span><strong>Browser notifications</strong><small>Saved account preference; browser permission and delivery are not configured here.</small></span><input type="checkbox" checked={!!settings.pushNotificationsEnabled} onChange={(event) => saveNotifications('pushNotificationsEnabled', event.target.checked)} /></label>
              </>}
              <div className="settings-note">Separate task and calendar reminder preferences are not supported by the current settings API.</div>
            </div>
          )}

          {activeSection.id === 'appearance' && (
            <div className="settings-section-body">
              <div className="settings-theme-grid">
                {THEMES.map(({ id, title, description, icon: Icon }) => (
                  <button key={id} className={`settings-theme-card ${themePreference === id ? 'selected' : ''}`} type="button" aria-pressed={themePreference === id} onClick={() => saveTheme(id)} disabled={saving}>
                    <span className={`settings-theme-preview ${id}`}><Icon size={23} /></span>
                    <span className="settings-theme-copy"><strong>{title}</strong><small>{description}</small></span>
                    {themePreference === id && <Check size={18} className="settings-theme-check" />}
                  </button>
                ))}
              </div>
              <div className="settings-note">Applied theme: <strong>{appliedTheme}</strong>. Accent color and compact layout are not configurable in the current theme settings.</div>
            </div>
          )}

          {activeSection.id === 'workspace' && (
            <div className="settings-section-body settings-stack">
              <section className="settings-info-card"><div className="settings-card-icon"><LayoutDashboard size={21} /></div><div><h3>Experiences & Spaces</h3><p>Enable Common, Developer or Student spaces and choose which work areas to use.</p><small>Choices are saved on this device; dashboard widgets are not changed by these preferences yet.</small><Link className="settings-inline-link" to="/experiences">Manage experiences <ExternalLink size={14} /></Link></div></section>
              <div className="settings-note">Default home page and dashboard layout preferences are not supported by the current workspace API.</div>
            </div>
          )}

          {activeSection.id === 'plan-billing' && (
            <div className="settings-section-body settings-stack">
              <section className="settings-info-card"><div className="settings-card-icon"><CreditCard size={21} /></div><div><h3>Plan and billing</h3><p>Subscription management is not connected to a billing backend yet.</p><small>No active plan or payment status is available to display.</small><Link className="settings-inline-link" to="/subscription">View available plans <ExternalLink size={14} /></Link></div></section>
            </div>
          )}

          {activeSection.id === 'data-privacy' && (
            <div className="settings-section-body settings-stack">
              <section className="settings-subcard"><h3><Database size={18} /> Export your data</h3><p>Download the data currently held for your OneHub account as JSON.</p><button className="btn btn-secondary" type="button" onClick={exportData}>Export User Data</button></section>
              <section className="settings-subcard settings-danger-card"><h3>Delete account</h3><p>Permanently remove your account, saved activities and integration credentials.</p><button className="btn btn-danger" type="button" onClick={() => setDeleteDialogOpen(true)}>Delete My Account</button></section>
            </div>
          )}
        </main>
      </div>

      <ConnectModal integration={selectedIntegration} isOpen={!!selectedIntegration} onClose={() => setSelectedIntegration(null)} onSuccess={() => fetchIntegrations(true)} />
      <ConfirmDialog isOpen={!!disconnectProvider} onClose={() => setDisconnectProvider(null)} onConfirm={disconnectIntegration} title="Disconnect Integration" message={`Disconnect ${disconnectProvider}? Its OneHub integration credentials will be removed.`} confirmText="Disconnect" isDanger />
      <ConfirmDialog isOpen={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} onConfirm={deleteAccount} title="Permanently Delete Account" message="This permanently deletes your account, connected credentials and associated activity. This cannot be undone." confirmText="Delete Account" isDanger />
    </div>
  );
}
