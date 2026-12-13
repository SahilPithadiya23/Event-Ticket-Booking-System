
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';

import BookingModal from '../../../components/home/BookingModal';
import { createBooking } from '../../../services/bookingService';

vi.mock('../../../services/bookingService', () => ({
  createBooking: vi.fn(),
}));

const event = {
  _id: 'event-1',
  name: 'Live Music Night',
  dateTime: '2027-01-20T18:00:00.000Z',
  venue: 'Ahmedabad',
  ticketPrice: 499,
  availableSeats: 50,
};

describe('BookingModal', () => {
  const onClose = vi.fn();
  const onBooked = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays event details and ticket information', () => {
    render(
      <BookingModal
        event={event}
        onClose={onClose}
        onBooked={onBooked}
      />
    );

    expect(screen.getByText('Live Music Night')).toBeInTheDocument();
    expect(screen.getByText('Ahmedabad')).toBeInTheDocument();
    expect(screen.getByText(/50/)).toBeInTheDocument();

    // ₹499 appears in both price per ticket and total amount.
    expect(screen.getAllByText('₹499')).toHaveLength(2);
  });

  it('updates total price when ticket quantity increases', () => {
    render(
      <BookingModal
        event={event}
        onClose={onClose}
        onBooked={onBooked}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /increase tickets/i })
    );

    expect(screen.getByText('₹998')).toBeInTheDocument();
  });

  it('does not allow selecting more than available seats', () => {
    render(
      <BookingModal
        event={{ ...event, availableSeats: 1 }}
        onClose={onClose}
        onBooked={onBooked}
      />
    );

    expect(
      screen.getByRole('button', { name: /increase tickets/i })
    ).toBeDisabled();
  });

  it('calls booking API with selected ticket quantity', async () => {
    createBooking.mockResolvedValue({
      success: true,
      data: { _id: 'booking-1' },
    });

    render(
      <BookingModal
        event={event}
        onClose={onClose}
        onBooked={onBooked}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /increase tickets/i })
    );

    fireEvent.click(
      screen.getByRole('button', { name: /book tickets/i })
    );

    await waitFor(() => {
      expect(createBooking).toHaveBeenCalledWith('event-1', 2);
    });

    expect(
      await screen.findByText(/tickets booked successfully/i)
    ).toBeInTheDocument();

    expect(onBooked).toHaveBeenCalled();
  });

  it('displays error when booking fails', async () => {
    createBooking.mockRejectedValue(
      new Error('Not enough seats available')
    );

    render(
      <BookingModal
        event={event}
        onClose={onClose}
        onBooked={onBooked}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /book tickets/i })
    );

    expect(
      await screen.findByText('Not enough seats available')
    ).toBeInTheDocument();
  });

  it('closes the modal when close button is clicked', () => {
    render(
      <BookingModal
        event={event}
        onClose={onClose}
        onBooked={onBooked}
      />
    );

    fireEvent.click(
      screen.getByRole('button', { name: /close booking/i })
    );

    expect(onClose).toHaveBeenCalled();
  });
});
