
import api from './api';

const eventService = {
  async getUpcomingEvents(params = {}, { signal } = {}) {
    const response = await api.get('/events/search', {
      params: { page: 1, limit: 6, ...params },
      signal,
    });

    return {
      events: response.data.events ?? [],
      pagination: response.data.pagination ?? {
        page: 1,
        limit: 6,
        total: 0,
        pages: 0,
      },
    };
  },
};

export default eventService;
