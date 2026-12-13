import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { formatEventDate, formatPrice } from '../../utils/formatDate';

const categoryImages = {
  music: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80',
  tech: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
  'food & drink': 'https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=900&q=80',
  comedy: 'https://images.unsplash.com/photo-1585699324551-f6c309nete?auto=format&fit=crop&w=900&q=80',
  'arts & culture': 'https://images.unsplash.com/photo-1501387480763-5d7e2d7f7c5b?auto=format&fit=crop&w=900&q=80',
  wellness: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80',
};

function getImage(category) {
  return categoryImages[String(category || '').toLowerCase()] || categoryImages.music;
}

export default function EventCard({ event, onBook }) {
  const date = formatEventDate(event.dateTime);
  const category = event.category?.name || 'Event';
  const soldOut = Number(event.availableSeats) <= 0;

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_2px_10px_rgba(30,20,20,0.035)] transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-44 overflow-hidden bg-stone-200">
        <img
          src={event.imageUrl || getImage(category)}
          alt={event.name}
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex h-11 w-10 flex-col items-center justify-center rounded-lg bg-white text-center shadow-md">
          <span className="text-[9px] font-extrabold tracking-wider text-[#c24b86]">{date.month}</span>
          <span className="text-lg font-black leading-5">{date.day}</span>
        </div>
        {soldOut && (
          <span className="absolute right-3 top-3 rounded-md bg-stone-900/85 px-2 py-1 text-[10px] font-bold text-white">Sold out</span>
        )}
      </div>

      <div className="p-4">
        <span className="inline-block rounded-full bg-[#f8edf3] px-2.5 py-1 text-[10px] font-bold capitalize text-[#a43d70]">{category}</span>
        <h3 className="mt-2 line-clamp-1 text-base font-bold tracking-tight text-stone-900" title={event.name}>{event.name}</h3>
        <div className="mt-3 space-y-2 text-xs text-stone-500">
          <p className="flex items-center gap-2"><CalendarDays size={13} className="shrink-0" />{date.dateTime}</p>
          <p className="flex items-center gap-2"><MapPin size={13} className="shrink-0" /><span className="line-clamp-1">{event.venue}</span></p>
        </div>
        <div className="mt-4 flex items-end justify-between border-t border-stone-100 pt-3">
          <div>
            <span className="block text-[10px] text-stone-400">Per ticket</span>
            <span className="text-lg font-black tracking-tight">{formatPrice(event.ticketPrice)}</span>
          </div>
          <button
            type="button"
            disabled={soldOut}
            onClick={() => onBook?.(event)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#f4e85b] px-3 py-2 text-xs font-bold text-stone-900 transition hover:bg-[#e9dc42] disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-400"
          >
            <Ticket size={13} /> {soldOut ? 'Sold out' : 'Book now'} <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </article>
  );
}
