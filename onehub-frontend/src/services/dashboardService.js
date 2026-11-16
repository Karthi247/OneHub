import api from './api';

export const dashboardService = {
  async getSummary() {
    return api.get('/dashboard/summary');
  },

  async getRecentActivities() {
    return api.get('/dashboard/recent-activities');
  },

  async getImportant() {
    return api.get('/dashboard/important');
  },

  async getActivityDistribution() {
    return api.get('/dashboard/activity-distribution');
  },
};

export default dashboardService;
