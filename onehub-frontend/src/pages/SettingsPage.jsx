import React, { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Moon,
  Sun,
  Laptop,
  Bell,
  Shield,
  Lock,
  Download,
  Trash2,
  Check,
} from 'lucide-react';
import settingsService from '../services/settingsService';
import ConfirmDialog from '../components/common/ConfirmDialog';
import PageBackButton from '../components/common/PageBackButton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';

export const SettingsPage = () => {
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useToast();
  const { themePreference, appliedTheme, setPreference } = useTheme();

  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // Profile Form
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');

  // Settings State
  const [settings, setSettings] = useState({
    theme: themePreference,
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

  const handleSelectThemePreference = async (pref) => {
    setPreference(pref);
    setSettings((prev) => ({ ...prev, theme: pref }));
    try {
      await settingsService.updateSettings({ theme: pref });
    } catch (e) {
      // ignored
    }
    showToast(`Theme updated to ${pref}`, 'success');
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

  const themeCards = [
    {
      id: 'light',
      label: 'Light Mode',
      desc: 'Warm Cornsilk & Papaya Whip with Bronze text',
      icon: Sun,
      iconColor: '#c58341',
      previewBg: '#fffef9',
      previewBorder: '#d8cca8',
    },
    {
      id: 'dark',
      label: 'Dark Mode',
      desc: 'Charcoal surfaces with vibrant Blue & Warm accents',
      icon: Moon,
      iconColor: '#2496CA',
      previewBg: '#292929',
      previewBorder: '#5c5c5c',
    },
    {
      id: 'system',
      label: 'System Preference',
      desc: 'Automatically aligns with device settings',
      icon: Laptop,
      iconColor: 'var(--teal)',
      previewBg: 'linear-gradient(135deg, #fffef9 50%, #292929 50%)',
      previewBorder: 'var(--border-strong)',
    },
  ];

  return (
    <div>
      <PageBackButton />
      <div className="page-header">
        <div>
          <h1 className="page-title">
            <Settings size={22} color="var(--accent)" />
            <span>Account Settings</span>
          </h1>
          <p className="page-subtitle">
            Manage your personal profile, appearance, notification preferences, and privacy controls
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {/* Navigation Tabs (Venture panel navigation) */}
        <div className="card" style={{ padding: '8px' }}>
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
                  gap: '10px',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: isActive ? 'var(--bg-active-nav)' : 'transparent',
                  border: '1px solid transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontWeight: isActive ? 500 : 400,
                  fontSize: '13px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background-color var(--transition-fast), color var(--transition-fast)',
                  marginBottom: '2px',
                }}
              >
                <Icon size={16} color={isActive ? 'var(--accent)' : 'var(--text-muted)'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div style={{ flex: '2 1 520px' }}>
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="card" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Profile Information
              </h2>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Update your account name and email address.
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

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* APPEARANCE TAB (Venture UI kit theme selector cards) */}
          {activeTab === 'appearance' && (
            <div className="card" style={{ padding: '24px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Appearance
                </h2>
                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  Customize how OneHub looks on your device.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                {themeCards.map((card) => {
                  const Icon = card.icon;
                  const isSelected = themePreference === card.id;
                  return (
                    <button
                      key={card.id}
                      onClick={() => handleSelectThemePreference(card.id)}
                      type="button"
                      aria-pressed={isSelected}
                      style={{
                        width: '100%',
                        padding: '16px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-card)',
                        border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
                        cursor: 'pointer',
                        transition: 'border-color var(--transition-fast), transform var(--transition-fast)',
                        position: 'relative',
                        textAlign: 'left',
                      }}
                    >
                      {/* Mini preview tile */}
                      <div
                        style={{
                          height: '56px',
                          borderRadius: 'var(--radius-sm)',
                          background: card.previewBg,
                          border: `1px solid ${card.previewBorder}`,
                          marginBottom: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon size={22} color={card.iconColor} />
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                          {card.label}
                        </span>
                        {isSelected && <Check size={16} color="var(--accent)" />}
                      </div>

                      <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                        {card.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>Currently applied visual theme:</span>
                <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                  {appliedTheme} Mode
                </span>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="card" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Notification Preferences
              </h2>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Configure when OneHub sends activity alerts.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                      Email Notifications
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Receive daily digest of important activities and sync statuses
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.emailNotificationsEnabled}
                    onChange={(e) => handleToggleNotification('emailNotificationsEnabled', e.target.checked)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                </div>

                <div style={{ height: '1px', backgroundColor: 'var(--border-divider)' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                      Push Notifications
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Enable browser alerts for high-priority pull requests or events
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.pushNotificationsEnabled}
                    onChange={(e) => handleToggleNotification('pushNotificationsEnabled', e.target.checked)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* PRIVACY TAB */}
          {activeTab === 'privacy' && (
            <div className="card" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Privacy Principles & Data Rights
              </h2>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '18px' }}>
                OneHub is built on privacy-first design: your digital activity is strictly yours. Data is encrypted and not shared with third-party advertising networks.
              </p>

              <div
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-secondary)',
                  marginBottom: '18px',
                }}
              >
                <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Data Export (JSON)
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  Download a structured JSON archive containing your account profile and activities.
                </p>
                <button className="btn btn-secondary btn-sm" onClick={handleExportData}>
                  <Download size={13} />
                  <span>Export All User Data</span>
                </button>
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--danger)',
                  backgroundColor: 'var(--danger-subtle)',
                }}
              >
                <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--danger)', marginBottom: '4px' }}>
                  Permanent Account Deletion
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                  Irrevocably deletes your user account, stored activities, and integration credentials.
                </p>
                <button className="btn btn-danger btn-sm" onClick={() => setShowDeleteModal(true)}>
                  <Trash2 size={13} />
                  <span>Delete My Account</span>
                </button>
              </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === 'security' && (
            <div className="card" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                Security & Passwords
              </h2>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Update your account password. All passwords are encrypted with BCrypt.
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

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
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
