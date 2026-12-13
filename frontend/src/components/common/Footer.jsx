import { Link } from 'react-router';
import { Ticket } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-stone-500 sm:flex-row sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-black text-stone-800">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-[#f4e85b]"><Ticket size={15} /></span>
          outthere.
        </Link>
        <span>Find your people. Find your next experience.</span>
        <span>© {new Date().getFullYear()} Outthere. All rights reserved.</span>
      </div>
    </footer>
  );
}
