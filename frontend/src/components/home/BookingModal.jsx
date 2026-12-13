
import { useState } from 'react';
import {
  X,
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  Minus,
  Plus,
  LoaderCircle,
  CheckCircle2,
} from 'lucide-react';

import { formatEventDate, formatPrice } from '../../utils/formatDate';
import { createBooking } from '../../services/bookingService';

export default function BookingModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const availableSeats = Math.max(0, Number(event.availableSeats) || 0);
  const ticketPrice = Number(event.ticketPrice) || 0;
  const totalPrice = tickets * ticketPrice;

  const dateInfo = formatEventDate(event.dateTime);

  const weekday = event.dateTime
    ? new Intl.DateTimeFormat('en-IN', {
        weekday: 'long',
      }).format(new Date(event.dateTime))
    : 'To be announced';

  const increaseTickets = () => {
    setTickets((current) =>
      Math.min(current + 1, availableSeats)
    );
  };

  const decreaseTickets = () => {
    setTickets((current) => Math.max(1, current - 1));
  };

  const handleBooking = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await createBooking(event._id, tickets);

      setSuccess(true);
      onBooked?.(response.data);
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="relative my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Close booking"
          onClick={onClose}
          disabled={loading}
          className="absolute right-4 top-4 rounded-lg p-2 text-stone-500 transition hover:bg-stone-100"
        >
          <X size={20} />
        </button>

        {success ? (
          <div className="py-8 text-center">
            <CheckCircle2
              size={52}
              className="mx-auto text-green-600"
            />

            <h2 className="mt-4 text-2xl font-black text-stone-900">
              Booking Confirmed!
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              Tickets booked successfully.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-xl bg-[#191719] px-6 py-3 text-sm font-bold text-white hover:bg-stone-700"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#a43d70]">
              Your next experience
            </p>

            <h2
              id="booking-title"
              className="mt-2 pr-8 text-2xl font-black tracking-tight text-stone-900"
            >
              Book Your Tickets
            </h2>

            <div className="mt-5 rounded-xl bg-[#f8f7f2] p-4">
              <h3 className="text-lg font-bold text-stone-900">
                {event.name}
              </h3>

              <div className="mt-4 space-y-3 text-sm text-stone-600">
                <div className="flex items-center gap-3">
                  <CalendarDays size={17} className="text-[#a43d70]" />
                  <span>
                    {weekday}, {dateInfo.dateTime}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Clock size={17} className="text-[#a43d70]" />
                  <span>
                    {event.dateTime && !Number.isNaN(new Date(event.dateTime).getTime())
                      ? new Date(event.dateTime).toLocaleTimeString('en-IN', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })
                      : 'Time to be announced'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={17} className="text-[#a43d70]" />
                  <span>{event.venue}</span>
                </div>

                <div className="flex items-center gap-3">
                  <Ticket size={17} className="text-[#a43d70]" />
                  <span>{availableSeats} tickets available</span>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-stone-800">
                  Select Tickets
                </span>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    aria-label="Decrease tickets"
                    disabled={tickets <= 1}
                    onClick={decreaseTickets}
                    className="rounded-lg border border-stone-200 p-2 disabled:opacity-40"
                  >
                    <Minus size={16} />
                  </button>

                  <span className="min-w-5 text-center font-bold">
                    {tickets}
                  </span>

                  <button
                    type="button"
                    aria-label="Increase tickets"
                    disabled={tickets >= availableSeats}
                    onClick={increaseTickets}
                    className="rounded-lg border border-stone-200 p-2 disabled:opacity-40"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-stone-200 pt-4">
              <div className="flex justify-between text-sm text-stone-500">
                <span>Price per ticket</span>
                <span>{formatPrice(ticketPrice)}</span>
              </div>

              <div className="flex justify-between text-sm text-stone-500">
                <span>Tickets selected</span>
                <span>{tickets}</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="font-bold text-stone-900">
                  Total Amount
                </span>

                <span className="text-2xl font-black text-stone-900">
                  {formatPrice(totalPrice)}
                </span>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={loading || availableSeats < 1}
              onClick={handleBooking}
             className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3.5 text-sm font-bold text-stone-900 transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Booking...
                </>
              ) : (
                'Book Tickets'
              )}
            </button>

            <p className="mt-3 text-center text-[11px] text-stone-400">
              Your booking will be confirmed after successful processing.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
