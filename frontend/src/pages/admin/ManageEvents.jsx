
import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Armchair,
  CalendarDays,
  Clock,
  MapPin,
  Ticket,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';

import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import EventForm from '../../components/admin/EventForm';
import AddSeatsModal from '../../components/admin/AddSeatsModal';
import useAdminEvents from '../../hooks/useAdminEvents';
import { formatPrice } from '../../utils/formatDate';

const formatDateTime = (value) => {
  if (!value) return { date: 'N/A', time: 'N/A' };

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { date: 'N/A', time: 'N/A' };
  }

  return {
    date: date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    time: date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
};

export default function ManageEvents() {
  const {
    events,
    categories,
    loading,
    error,
    refresh,
    createEvent,
    updateEvent,
    deleteEvent,
    addSeats,
  } = useAdminEvents();

  const [showEventForm, setShowEventForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [seatsEvent, setSeatsEvent] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleAddEvent = () => {
    setSelectedEvent(null);
    setShowEventForm(true);
  };

  const handleEditEvent = (event) => {
    setSelectedEvent(event);
    setShowEventForm(true);
  };

  const handleSaveEvent = async (eventData) => {
    setActionError('');

    if (selectedEvent) {
      await updateEvent(selectedEvent._id, eventData);
    } else {
      await createEvent(eventData);
    }
  };

  const handleDeleteEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionError('');
      await deleteEvent(event._id);
    } catch (err) {
      setActionError(err.message || 'Unable to delete event.');
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    setActionError('');
    await addSeats(eventId, seats);
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f8f7f2] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">

          {/* Page heading */}
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-stone-500">
                Admin Dashboard
              </p>

              <h1 className="text-3xl font-black tracking-tight text-stone-900 sm:text-4xl">
                Manage Events
              </h1>

              <p className="mt-2 text-sm text-stone-500">
                Create, update and manage your events.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddEvent}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-stone-900 shadow-sm transition hover:bg-yellow-500 sm:self-auto"
            >
              <Plus size={19} />
              Add Event
            </button>
          </div>

          {/* Event count */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm font-medium text-stone-500">
                Total Events
              </p>

              <p className="mt-2 text-3xl font-black text-stone-900">
                {events.length}
              </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <p className="text-sm font-medium text-stone-500">
                Available Seats
              </p>

              <p className="mt-2 text-3xl font-black text-stone-900">
                {events.reduce(
                  (total, event) =>
                    total + Number(event.availableSeats || 0),
                  0
                )}
              </p>
            </div>
          </div>

          {/* Errors */}
          {(error || actionError) && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {actionError || error}
            </div>
          )}

          {/* Events table */}
          <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-5 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-stone-900">
                  All Events
                </h2>

                <p className="mt-1 text-xs text-stone-500">
                  Manage your existing events
                </p>
              </div>

              <button
                type="button"
                onClick={() => refresh()}
                disabled={loading}
                aria-label="Refresh events"
                className="rounded-lg border border-stone-200 p-2.5 text-stone-600 transition hover:bg-stone-100 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={loading ? 'animate-spin' : ''}
                />
              </button>
            </div>

            {loading ? (
              <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-stone-500">
                <LoaderCircle className="animate-spin" size={22} />
                Loading events...
              </div>
            ) : events.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                <Ticket size={40} className="mb-3 text-stone-300" />

                <h3 className="font-bold text-stone-800">
                  No events found
                </h3>

                <p className="mt-1 text-sm text-stone-500">
                  Add your first event to get started.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-stone-50">
                    <tr className="text-xs font-bold uppercase tracking-wide text-stone-500">
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Event Name</th>
                      <th className="px-5 py-4">Venue</th>
                      <th className="px-5 py-4">Date & Time</th>
                      <th className="px-5 py-4">Available Seats</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-stone-100">
                    {events.map((event) => {
                      const dateTime = formatDateTime(event.dateTime);

                      const categoryName =
                        event.category?.name ||
                        categories.find(
                          (category) =>
                            category._id === event.category
                        )?.name ||
                        'Uncategorized';

                      return (
                        <tr
                          key={event._id}
                          className="transition hover:bg-stone-50/80"
                        >
                          <td className="px-5 py-5">
                            <span className="inline-flex rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold capitalize text-yellow-800">
                              {categoryName}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <p className="font-bold text-stone-900">
                              {event.name}
                            </p>

                            <p className="mt-1 text-xs text-stone-400">
                              {event.eventCode}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <span className="flex items-center gap-2 text-sm text-stone-600">
                              <MapPin
                                size={15}
                                className="shrink-0 text-stone-400"
                              />
                              {event.venue}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <p className="flex items-center gap-2 text-sm text-stone-700">
                              <CalendarDays size={15} className="text-stone-400" />
                              {dateTime.date}
                            </p>

                            <p className="mt-1 flex items-center gap-2 text-xs text-stone-500">
                              <Clock size={14} />
                              {dateTime.time}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <span className="font-bold text-stone-900">
                              {event.availableSeats ?? 0}
                            </span>

                            <span className="ml-1 text-xs text-stone-400">
                              / {event.totalSeats ?? 0}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditEvent(event)}
                                title="Edit Event"
                                aria-label={`Edit ${event.name}`}
                                className="rounded-lg border border-stone-200 p-2 text-stone-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => setSeatsEvent(event)}
                                title="Add Seats"
                                aria-label={`Add seats to ${event.name}`}
                                className="rounded-lg border border-stone-200 p-2 text-stone-600 transition hover:border-yellow-300 hover:bg-yellow-50 hover:text-yellow-700"
                              >
                                <Armchair size={17} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteEvent(event)}
                                title="Delete Event"
                                aria-label={`Delete ${event.name}`}
                                className="rounded-lg border border-stone-200 p-2 text-stone-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />

      {showEventForm && (
        <EventForm
          event={selectedEvent}
          categories={categories}
          onClose={() => setShowEventForm(false)}
          onSubmit={handleSaveEvent}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onSubmit={handleAddSeats}
        />
      )}
    </>
  );
}
