import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, onSubmit }) {
  return (
    <form
      onSubmit={(event) => { event.preventDefault(); onSubmit?.(); }}
      className="flex h-12 w-full items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 shadow-sm transition focus-within:border-stone-400"
      role="search"
    >
      <Search size={18} className="shrink-0 text-stone-400" />
      <input
        aria-label="Search events"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search events, venues, and more"
        className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} className="text-xs font-semibold text-stone-500 hover:text-stone-900">
          Clear
        </button>
      )}
    </form>
  );
}
