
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

  async getAdminEvents({ signal } = {}) {
    const response = await api.get('/events', {
      params: { page: 1, limit: 100 },
      signal,
    });

    return response.data.events ?? [];
  },

  async createEvent(eventData) {
    const response = await api.post('/events', eventData);
    return response.data.data;
  },

  async updateEvent(eventId, eventData) {
    const response = await api.put(`/events/${eventId}`, eventData);
    return response.data.data;
  },

  async deleteEvent(eventId) {
    const response = await api.delete(`/events/${eventId}`);
    return response.data;
  },

  async addSeats(eventId, seats) {
    const response = await api.post(
      `/events/${eventId}/add-seats`,
      { seats }
    );

    return response.data.data;
  },
};

export default eventService;
