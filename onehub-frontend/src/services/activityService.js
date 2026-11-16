import api from './api';

export const activityService = {
  async getActivities(params = {}) {
    return api.get('/activities', { params });
  },

  async getActivityById(id) {
    return api.get(`/activities/${id}`);
  },

  async getRecentActivities() {
    return api.get('/activities/recent');
  },

  async getImportantActivities(params = {}) {
    return api.get('/activities/important', { params });
  },

  async getUnreadActivities(params = {}) {
    return api.get('/activities/unread', { params });
  },

  async getActivitiesByCategory(category, params = {}) {
    return api.get(`/activities/category/${category}`, { params });
  },

  async getActivitiesBySource(source, params = {}) {
    return api.get(`/activities/source/${source}`, { params });
  },

  async createActivity(data) {
    return api.post('/activities', data);
  },

  async updateActivity(id, data) {
    return api.put(`/activities/${id}`, data);
  },

  async markAsRead(id, isRead = true) {
    return api.patch(`/activities/${id}/read`, null, { params: { isRead } });
  },

  async markAsImportant(id, isImportant = true) {
    return api.patch(`/activities/${id}/important`, null, { params: { isImportant } });
  },

  async archiveActivity(id, isArchived = true) {
    return api.patch(`/activities/${id}/archive`, null, { params: { isArchived } });
  },

  async markAllAsRead() {
    return api.patch('/activities/read-all');
  },

  async deleteActivity(id) {
    return api.delete(`/activities/${id}`);
  },

  async clearArchive() {
    return api.delete('/activities/archive');
  },
};

export default activityService;
