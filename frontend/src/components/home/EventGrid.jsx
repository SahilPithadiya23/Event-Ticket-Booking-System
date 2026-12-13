import EventCard from './EventCard';

export default function EventGrid({ events, onBook }) {
  if (!events.length) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 px-5 py-14 text-center">
        <p className="text-base font-bold text-stone-800">No events found</p>
        <p className="mt-1 text-sm text-stone-500">Try another search or choose a different category.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => <EventCard key={event._id} event={event} onBook={onBook} />)}
    </div>
  );
}
