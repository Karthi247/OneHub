import api from './api';

export const searchService = {
  async search(query, params = {}) {
    return api.get('/search', {
      params: { q: query, ...params },
    });
  },
};

export default searchService;
