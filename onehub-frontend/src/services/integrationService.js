import api from './api';

export const integrationService = {
  async getIntegrations() {
    return api.get('/integrations');
  },

  async getIntegration(provider) {
    return api.get(`/integrations/${provider}`);
  },

  async connectIntegration(provider, data) {
    return api.post(`/integrations/${provider}/connect`, data);
  },

  async disconnectIntegration(provider) {
    return api.delete(`/integrations/${provider}/disconnect`);
  },

  async syncIntegration(provider) {
    return api.post(`/integrations/${provider}/sync`);
  },

  async getStatus() {
    return api.get('/integrations/status');
  },
};

export default integrationService;
