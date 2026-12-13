
import { useCallback, useEffect, useState } from 'react';

import eventService from '../services/eventService';
import categoryService from '../services/categoryService';

export default function useAdminEvents() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    try {
      const [eventResult, categoryResult] = await Promise.all([
        eventService.getAdminEvents({ signal }),
        categoryService.getCategories({ signal }),
      ]);

      if (signal?.aborted) return;

      setEvents(eventResult);
      setCategories(categoryResult);
    } catch (err) {
      if (
        err.name !== 'CanceledError' &&
        err.code !== 'ERR_CANCELED'
      ) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to load events.'
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    refresh(controller.signal);

    return () => controller.abort();
  }, [refresh]);

  const createEvent = async (eventData) => {
    const createdEvent = await eventService.createEvent(eventData);

    await refresh();
    return createdEvent;
  };

  const updateEvent = async (eventId, eventData) => {
    const updatedEvent = await eventService.updateEvent(
      eventId,
      eventData
    );

    await refresh();
    return updatedEvent;
  };

  const deleteEvent = async (eventId) => {
    await eventService.deleteEvent(eventId);

    setEvents((current) =>
      current.filter((event) => event._id !== eventId)
    );
  };

  const addSeats = async (eventId, seats) => {
    const updatedEvent = await eventService.addSeats(eventId, seats);

    await refresh();
    return updatedEvent;
  };

  return {
    events,
    categories,
    loading,
    error,
    refresh,
    createEvent,
    updateEvent,
    deleteEvent,
    addSeats,
  };
}
