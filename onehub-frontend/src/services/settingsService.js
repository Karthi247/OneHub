import api from './api';

export const settingsService = {
  async getSettings() {
    return api.get('/settings');
  },

  async updateSettings(data) {
    return api.put('/settings', data);
  },

  async updateNotifications(emailNotifications, pushNotifications) {
    return api.put('/settings/notifications', null, {
      params: { emailNotifications, pushNotifications }
    });
  },

  async exportPrivacyData() {
    return api.get('/settings/privacy');
  },

  async updateProfile(data) {
    return api.put('/users/profile', data);
  },

  async changePassword(data) {
    return api.put('/users/change-password', data);
  },

  async deleteAccount() {
    return api.delete('/users/account');
  },
};

export default settingsService;
