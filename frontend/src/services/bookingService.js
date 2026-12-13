import api from './api';

const handleApiError = (error) => {
  throw new Error(
    error.response?.data?.message ||
    error.message ||
    'Something went wrong. Please try again.'
  );
};

export const createBooking = async (eventId, tickets) => {
  try {
    const response = await api.post(`/events/${eventId}/book`, {
      tickets,
    });

    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getMyBookings = async () => {
  try {
    const response = await api.get('/bookings/me');
    return response.data.data || [];
  } catch (error) {
    return handleApiError(error);
  }
};

export const cancelBooking = async (bookingId) => {
  try {
    const response = await api.post(`/bookings/${bookingId}/cancel`);
    return response.data.data;
  } catch (error) {
    return handleApiError(error);
  }
};