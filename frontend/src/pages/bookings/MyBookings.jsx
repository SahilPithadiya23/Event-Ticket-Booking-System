import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  LoaderCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';

import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

import {
  getMyBookings,
  cancelBooking,
} from '../../services/bookingService';

import { formatPrice } from '../../utils/formatDate';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(err.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    setCancellingId(bookingId);
    setError('');

    try {
      const updatedBooking = await cancelBooking(bookingId);

      setBookings((currentBookings) =>
  currentBookings.map((booking) =>
    booking._id === bookingId
      ? {
          ...booking,
          status: updatedBooking.status,
        }
      : booking
  )
);
    } catch (err) {
      setError(err.message || 'Unable to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7f2]">
      <Navbar />

      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {/* Page heading */}
        <div className="mb-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#a43d70]">
            — Your experiences
          </p>

          <h1 className="mt-2 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl">
            My Bookings<span className="text-[#c24b86]">.</span>
          </h1>

          <p className="mt-2 text-sm text-stone-500">
            View and manage all your event bookings.
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-stone-500">
            <LoaderCircle size={20} className="animate-spin" />
            Loading your bookings...
          </div>
        ) : bookings.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-16 text-center">
            <Ticket size={40} className="mx-auto text-stone-400" />

            <h2 className="mt-4 text-xl font-bold text-stone-900">
              No bookings yet
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              Your booked events will appear here.
            </p>
          </div>
        ) : (
          /* Booking list */
          <div className="grid gap-5">
            {bookings.map((booking) => {
              const event = booking.event;
              const isCancelled = booking.status === 'cancelled';

              const eventDate = event?.dateTime
                ? new Date(event.dateTime)
                : null;

              const validDate =
                eventDate && !Number.isNaN(eventDate.getTime());

              return (
                <article
                  key={booking._id}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">

                    {/* Event details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-black text-stone-900">
                          {event?.name || 'Event details unavailable'}
                        </h2>

                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                            isCancelled
                              ? 'bg-red-50 text-red-700'
                              : 'bg-green-50 text-green-700'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                     

                      <div className="mt-5 grid gap-4 text-sm text-stone-600 sm:grid-cols-2">

                        <div className="flex items-center gap-2">
                          <CalendarDays size={16} className="text-[#a43d70]" />
                          <span>
                            {validDate
                              ? eventDate.toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : 'Date unavailable'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-[#a43d70]" />
                          <span>
                            {validDate
                              ? eventDate.toLocaleTimeString('en-IN', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })
                              : 'Time unavailable'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-[#a43d70]" />
                          <span>
                            {event?.venue || 'Venue unavailable'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Ticket size={16} className="text-[#a43d70]" />
                          <span>
                            {booking.tickets} tickets
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Booking amount and actions */}
                    <div className="flex flex-row items-center justify-between gap-4 border-t border-stone-100 pt-4 sm:min-w-[180px] sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                      <div>
                        <p className="text-xs text-stone-400">
                          Total amount
                        </p>

                        <p className="mt-1 text-xl font-black text-stone-900">
                          {formatPrice(booking.totalPrice)}
                        </p>
                      </div>

                      {!isCancelled && (
                        <button
                          type="button"
                          disabled={cancellingId === booking._id}
                          onClick={() => handleCancelBooking(booking._id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {cancellingId === booking._id ? (
                            <LoaderCircle size={14} className="animate-spin" />
                          ) : (
                            <XCircle size={14} />
                          )}

                          {cancellingId === booking._id
                            ? 'Cancelling...'
                            : 'Cancel Booking'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-stone-100 bg-stone-50/70 px-5 py-3 sm:px-6">
                    <p className="text-xs text-stone-500">
                      Booked on:{' '}
                      {booking.bookedAt
                        ? new Date(booking.bookedAt).toLocaleString('en-IN')
                        : 'Date unavailable'}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && error && (
          <button
            type="button"
            onClick={fetchBookings}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#191719] px-4 py-2 text-sm font-semibold text-white hover:bg-stone-700"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        )}
      </main>

      <Footer />
    </div>
  );
}