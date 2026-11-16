import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Moon,
  Sun,
  Bell,
  Shield,
  Lock,
  Download,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import settingsService from '../services/settingsService';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // Profile Form
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');

  // Settings State
  const [settings, setSettings] = useState({
    theme: 'dark',
    emailNotificationsEnabled: true,
    pushNotificationsEnabled: false,
  });

  // Security Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const fetchSettings = async () => {
    try {
      const res = await settingsService.getSettings();
      if (res?.data) {
        setSettings(res.data);
      }
    } catch (e) {
      // Use defaults
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await settingsService.updateProfile({ fullName, email });
      if (res?.data) {
        updateUser(res.data);
      }
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleNotification = async (type, val) => {
    const updated = { ...settings, [type]: val };
    setSettings(updated);
    try {
      await settingsService.updateNotifications(
        type === 'emailNotificationsEnabled' ? val : settings.emailNotificationsEnabled,
        type === 'pushNotificationsEnabled' ? val : settings.pushNotificationsEnabled
      );
      showToast('Notification preferences saved', 'success');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  const handleChangeTheme = async (themeName) => {
    setSettings((prev) => ({ ...prev, theme: themeName }));
    document.documentElement.setAttribute('data-theme', themeName);
    try {
      await settingsService.updateSettings({ theme: themeName });
      showToast(`Theme changed to ${themeName}`, 'success');
    } catch (e) {
      // Ignored
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters', 'warning');
      return;
    }

    try {
      setLoading(true);
      await settingsService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      showToast('Password changed successfully!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast(err.message || 'Failed to change password', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    try {
      showToast('Preparing your personal data export...', 'info');
      const res = await settingsService.exportPrivacyData();
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `onehub-data-export-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('Data exported successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to export data', 'error');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await settingsService.deleteAccount();
      showToast('Your account and all associated records have been deleted.', 'success');
      logout();
    } catch (err) {
      showToast(err.message || 'Failed to delete account', 'error');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Moon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Data', icon: Shield },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Settings size={24} color="var(--accent)" />
            <span>Account Settings</span>
          </h1>
          <p className="page-subtitle">
            Manage your personal profile, notification preferences, appearance, and privacy settings
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', alignItems: 'start' }}>
        {/* Navigation Tabs */}
        <div className="card" style={{ padding: '12px' }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '11px 16px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: isActive ? 'var(--bg-secondary)' : 'transparent',
                  border: isActive ? '1px solid var(--border)' : '1px solid transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '13.5px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'var(--transition)',
                  marginBottom: '4px',
                }}
              >
                <Icon size={17} color={isActive ? 'var(--accent)' : 'var(--text-muted)'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div style={{ flex: '2 1 500px' }}>
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Profile Information
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Update your account details and primary contact email.
              </p>

              <form onSubmit={handleUpdateProfile}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* APPEARANCE TAB */}
          {activeTab === 'appearance' && (
            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Appearance & Theme
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Choose your preferred interface theme. Dark mode is optimized for high contrast and developer focus.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div
                  onClick={() => handleChangeTheme('dark')}
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: '#111821',
                    border: settings.theme === 'dark' ? '2px solid var(--accent)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <Moon size={32} color="var(--accent)" style={{ margin: '0 auto 10px' }} />
                  <div style={{ fontWeight: 600, color: '#F5F7FA', fontSize: '14px' }}>Dark Theme</div>
                  <div style={{ fontSize: '11px', color: '#9AA8B5', marginTop: '4px' }}>Recommended default</div>
                </div>

                <div
                  onClick={() => handleChangeTheme('light')}
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: '#FFFFFF',
                    border: settings.theme === 'light' ? '2px solid var(--accent)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <Sun size={32} color="#2563EB" style={{ margin: '0 auto 10px' }} />
                  <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '14px' }}>Light Theme</div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '4px' }}>Clean high key</div>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Notification Preferences
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Configure how and when OneHub notifies you regarding urgent digital activities.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                      Email Notifications
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Receive daily digest of important activities and synchronization errors
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.emailNotificationsEnabled}
                    onChange={(e) => handleToggleNotification('emailNotificationsEnabled', e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                </div>

                <div style={{ height: '1px', backgroundColor: 'var(--border)' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                      Push Notifications
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Enable browser web-push alerts for high-priority pull requests or calendar events
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.pushNotificationsEnabled}
                    onChange={(e) => handleToggleNotification('pushNotificationsEnabled', e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* PRIVACY TAB */}
          {activeTab === 'privacy' && (
            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Privacy Principles & Data Rights
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
                OneHub is built on strict data privacy principles: your digital activity is strictly yours. We do not sell your activity data, run ad tracking, or transmit your records to unauthorized external AI models.
              </p>

              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  marginBottom: '24px',
                }}
              >
                <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '6px' }}>
                  Data Export (JSON)
                </h4>
                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                  Download a complete structured JSON archive containing your account profile, preferences, and indexed activities.
                </p>
                <button className="btn btn-secondary btn-sm" onClick={handleExportData}>
                  <Download size={14} />
                  <span>Export All User Data</span>
                </button>
              </div>

              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(241, 107, 117, 0.3)',
                  backgroundColor: 'rgba(241, 107, 117, 0.05)',
                }}
              >
                <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--danger)', marginBottom: '6px' }}>
                  Permanent Account Deletion
                </h4>
                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                  Irrevocably deletes your user account, stored activities, connected services, and encryption keys from the database.
                </p>
                <button className="btn btn-danger btn-sm" onClick={() => setShowDeleteModal(true)}>
                  <Trash2 size={14} />
                  <span>Delete My Account</span>
                </button>
              </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="card" style={{ padding: '28px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Security & Passwords
              </h2>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                Update your account password. All passwords are encrypted with BCrypt (strength 10).
              </p>

              <form onSubmit={handleChangePassword}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">New Password (min 8 chars)</label>
                  <input
                    type="password"
                    className="form-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    className="form-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Changing Password...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Account Deletion Dialog */}
      <ConfirmDialog
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
        title="Permanently Delete Account"
        message="Are you absolutely sure? This will permanently wipe your account, connected tokens, and all digital activity records. This operation cannot be reversed."
        confirmText="Yes, Delete My Account"
        isDanger={true}
      />
    </div>
  );
};

export default SettingsPage;
