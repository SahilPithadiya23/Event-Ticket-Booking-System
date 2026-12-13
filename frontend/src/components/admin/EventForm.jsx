
import { useEffect, useState } from 'react';
import { X, LoaderCircle } from 'lucide-react';

const initialForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  ticketPrice: '',
  totalSeats: '',
};

const getLocalDateTime = (dateTime) => {
  if (!dateTime) return '';

  const date = new Date(dateTime);

  if (Number.isNaN(date.getTime())) return '';

  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

export default function EventForm({
  event,
  categories,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (event) {
      setForm({
        eventCode: event.eventCode || '',
        name: event.name || '',
        venue: event.venue || '',
        category: event.category?.name || event.category || '',
        dateTime: getLocalDateTime(event.dateTime),
        ticketPrice: event.ticketPrice ?? '',
        totalSeats: event.totalSeats ?? '',
      });
    } else {
      setForm(initialForm);
    }
  }, [event]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const eventData = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
    };

    if (!event) {
      eventData.totalSeats = Number(form.totalSeats);
    }

    try {
      setLoading(true);
      await onSubmit(eventData);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save event.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-5 shadow-xl sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-stone-900">
            {event ? 'Edit Event' : 'Add New Event'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              Event Code
            </label>
            <input
              name="eventCode"
              value={form.eventCode}
              onChange={handleChange}
              required
              maxLength={30}
              className={inputClass}
              placeholder="EVT001"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              Event Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={120}
              className={inputClass}
              placeholder="Enter event name"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              Category
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select category</option>

              {categories.map((category) => (
                <option key={category._id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              Venue
            </label>
            <input
              name="venue"
              value={form.venue}
              onChange={handleChange}
              required
              maxLength={150}
              className={inputClass}
              placeholder="Enter venue"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold">
              Date & Time
            </label>
            <input
              type="datetime-local"
              name="dateTime"
              value={form.dateTime}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">
                Ticket Price (₹)
              </label>
              <input
                type="number"
                name="ticketPrice"
                value={form.ticketPrice}
                onChange={handleChange}
                required
                min="0"
                step="1"
                className={inputClass}
                placeholder="500"
              />
            </div>

            {!event && (
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Total Seats
                </label>
                <input
                  type="number"
                  name="totalSeats"
                  value={form.totalSeats}
                  onChange={handleChange}
                  required
                  min="1"
                  step="1"
                  className={inputClass}
                  placeholder="100"
                />
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-bold text-stone-900 transition hover:bg-yellow-500 disabled:opacity-50"
          >
            {loading && <LoaderCircle size={18} className="animate-spin" />}
            {event ? 'Update Event' : 'Create Event'}
          </button>
        </form>
      </div>
    </div>
  );
}
