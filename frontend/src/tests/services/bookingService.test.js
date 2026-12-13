
import { describe, expect, it, vi, beforeEach } from 'vitest';

import api from '../../services/api';
import { createBooking } from '../../services/bookingService';

vi.mock('../../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('Booking Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sends booking request with event id and ticket quantity', async () => {
    const response = {
      data: {
        success: true,
        data: {
          _id: 'booking-1',
          tickets: 2,
          totalPrice: 998,
        },
      },
    };

    api.post.mockResolvedValue(response);

    const result = await createBooking('event-1', 2);

    expect(api.post).toHaveBeenCalledWith('/events/event-1/book', {
      tickets: 2,
    });

    expect(result).toEqual(response.data);
  });

  it('throws error when booking request fails', async () => {
    api.post.mockRejectedValue({
      response: {
        data: {
          message: 'Not enough seats available',
        },
      },
      message: 'Request failed',
    });

    await expect(createBooking('event-1', 2))
      .rejects.toThrow('Not enough seats available');
  });
});
