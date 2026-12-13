
import { useState } from 'react';
import { X, LoaderCircle } from 'lucide-react';

export default function AddSeatsModal({
  event,
  onClose,
  onSubmit,
}) {
  const [seats, setSeats] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const quantity = Number(seats);

    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Please enter a valid number of seats.');
      return;
    }

    try {
      setLoading(true);
      await onSubmit(event._id, quantity);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to add seats.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">Add Seats</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 hover:bg-stone-100"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-2 text-sm text-stone-500">
          Event: <strong className="text-stone-900">{event.name}</strong>
        </p>

        <p className="mb-5 text-sm text-stone-500">
          Currently available: {event.availableSeats ?? 0}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Number of seats to add
            </label>

            <input
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              placeholder="Enter number of seats"
              className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-yellow-400"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-bold text-stone-900 hover:bg-yellow-500 disabled:opacity-50"
          >
            {loading && <LoaderCircle size={18} className="animate-spin" />}
            Add Seats
          </button>
        </form>
      </div>
    </div>
  );
}
