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
    if (provider === 'gmail') return api.delete('/integrations/gmail/disconnect');
    return api.delete(`/integrations/${provider}/disconnect`);
  },

  async syncIntegration(provider) {
    if (provider === 'gmail') return api.post('/integrations/gmail/sync');
    return api.post(`/integrations/${provider}/sync`);
  },

  async authorizeGmail() {
    return api.get('/integrations/gmail/authorize');
  },

  async getGmailStatus() {
    return api.get('/integrations/gmail/status');
  },

  async getStatus() {
    return api.get('/integrations/status');
  },
};

export default integrationService;
