import { CalendarDays, Music2, Utensils, Drama, Palette, Dumbbell, Laptop, Shapes } from 'lucide-react';

const icons = {
  music: Music2,
  'food & drink': Utensils,
  comedy: Drama,
  'arts & culture': Palette,
  wellness: Dumbbell,
  tech: Laptop,
};

export default function CategoryFilters({ categories, selected, onSelect }) {
  const options = [{ _id: 'all', name: 'All events' }, ...categories];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Filter events by category">
      {options.map((category) => {
        const active = selected === category.name;
        const Icon = category.name === 'All events'
          ? Shapes
          : (icons[category.name.toLowerCase()] || CalendarDays);
        return (
          <button
            key={category._id}
            type="button"
            onClick={() => onSelect(category.name)}
            aria-pressed={active}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold capitalize transition ${
              active
                ? 'border-[#29232a] bg-[#29232a] text-white'
                : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
            }`}
          >
            <Icon size={14} /> {category.name}
          </button>
        );
      })}
    </div>
  );
}
