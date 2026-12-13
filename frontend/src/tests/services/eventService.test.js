
import { describe, it, expect, vi, beforeEach } from 'vitest';

import api from '../../services/api';
import eventService from '../../services/eventService';

vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('eventService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch admin events', async () => {
    const events = [
      { _id: '1', name: 'Music Festival' },
      { _id: '2', name: 'Tech Conference' },
    ];

    api.get.mockResolvedValue({
      data: { events },
    });

    const result = await eventService.getAdminEvents();

    expect(api.get).toHaveBeenCalledWith('/events', {
      params: { page: 1, limit: 100 },
      signal: undefined,
    });

    expect(result).toEqual(events);
  });

  it('should create an event', async () => {
    const eventData = {
      eventCode: 'EVT001',
      name: 'Music Festival',
      venue: 'Ahmedabad',
      category: 'category-id',
      dateTime: '2027-01-15T12:00:00.000Z',
      ticketPrice: 500,
      totalSeats: 100,
    };

    const createdEvent = {
      _id: 'event-id',
      ...eventData,
    };

    api.post.mockResolvedValue({
      data: { data: createdEvent },
    });

    const result = await eventService.createEvent(eventData);

    expect(api.post).toHaveBeenCalledWith('/events', eventData);
    expect(result).toEqual(createdEvent);
  });

  it('should update an event', async () => {
    const eventData = { name: 'Updated Festival' };

    api.put.mockResolvedValue({
      data: { data: { _id: 'event-id', ...eventData } },
    });

    const result = await eventService.updateEvent(
      'event-id',
      eventData
    );

    expect(api.put).toHaveBeenCalledWith(
      '/events/event-id',
      eventData
    );

    expect(result.name).toBe('Updated Festival');
  });

  it('should delete an event', async () => {
    api.delete.mockResolvedValue({
      data: { success: true },
    });

    const result = await eventService.deleteEvent('event-id');

    expect(api.delete).toHaveBeenCalledWith('/events/event-id');
    expect(result.success).toBe(true);
  });

  it('should add seats to an event', async () => {
    const updatedEvent = {
      _id: 'event-id',
      availableSeats: 150,
      totalSeats: 150,
    };

    api.post.mockResolvedValue({
      data: { data: updatedEvent },
    });

    const result = await eventService.addSeats('event-id', 50);

    expect(api.post).toHaveBeenCalledWith(
      '/events/event-id/add-seats',
      { seats: 50 }
    );

    expect(result).toEqual(updatedEvent);
  });
});
