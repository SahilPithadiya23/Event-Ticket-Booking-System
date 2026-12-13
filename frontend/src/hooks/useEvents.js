
import { useCallback, useEffect, useState } from 'react';

import eventService from '../services/eventService';
import categoryService from '../services/categoryService';

export default function useEvents(filters) {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    try {
      // Load events independently.
      const eventResult = await eventService.getUpcomingEvents(
        filters,
        { signal }
      );

      if (signal?.aborted) return;

      setEvents(eventResult.events);
      setPagination(eventResult.pagination);

      // Categories should not block event cards.
      try {
        const categoryResult = await categoryService.getCategories({
          signal,
        });

        if (!signal?.aborted) {
          setCategories(categoryResult);
        }
      } catch (categoryError) {
        if (
          categoryError.name !== 'CanceledError' &&
          categoryError.code !== 'ERR_CANCELED'
        ) {
          console.error('Category loading failed:', categoryError);
        }
      }
    } catch (requestError) {
      if (
        requestError.name !== 'CanceledError' &&
        requestError.code !== 'ERR_CANCELED'
      ) {
        setError(
          requestError.response?.data?.message ||
          requestError.message ||
          'Unable to load events.'
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();

    loadData(controller.signal);

    return () => controller.abort();
  }, [loadData]);

  const refresh = useCallback(() => {
    loadData();
  }, [loadData]);

  return {
    events,
    categories,
    pagination,
    loading,
    error,
    refresh,
  };
}
