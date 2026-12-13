
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EventCard from '../../../components/home/EventCard';

const event = {
  _id: 'event-1',
  name: 'Live Music Night',
  dateTime: '2027-01-20T18:00:00.000Z',
  venue: 'Ahmedabad',
  ticketPrice: 499,
  availableSeats: 50,
  imageUrl: '/images/event.jpg',
  category: {
    name: 'Music',
  },
};

describe('EventCard', () => {
  it('displays event information', () => {
    render(<EventCard event={event} />);

    expect(screen.getByText('Live Music Night')).toBeInTheDocument();
    expect(screen.getByText('Ahmedabad')).toBeInTheDocument();
    expect(screen.getByText('Music')).toBeInTheDocument();
    expect(screen.getByText(/₹499/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book now/i })).toBeInTheDocument();
  });

  it('displays event image', () => {
    render(<EventCard event={event} />);

    expect(screen.getByRole('img', { name: 'Live Music Night' }))
      .toHaveAttribute('src', '/images/event.jpg');
  });

  it('calls onBook when Book now is clicked', () => {
    const onBook = vi.fn();

    render(<EventCard event={event} onBook={onBook} />);

    fireEvent.click(screen.getByRole('button', { name: /book now/i }));

    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables booking when event is sold out', () => {
    const soldOutEvent = {
      ...event,
      availableSeats: 0,
    };

    render(<EventCard event={soldOutEvent} />);

    expect(screen.getByRole('button', { name: /sold out/i }))
      .toBeDisabled();
  });

  it('displays default category when category is missing', () => {
    const eventWithoutCategory = {
      ...event,
      category: null,
    };

    render(<EventCard event={eventWithoutCategory} />);

    expect(screen.getByText('Event')).toBeInTheDocument();
  });
});
