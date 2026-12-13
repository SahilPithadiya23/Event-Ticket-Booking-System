
import { useMemo, useState } from 'react';
import {
  CalendarDays,
  LoaderCircle,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { useNavigate } from 'react-router';

import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import Button from '../../components/common/TempButton';

import HeroSection from '../../components/home/HeroSection';
import SearchBar from '../../components/home/SearchBar';
import CategoryFilters from '../../components/home/CategoryFilters';
import EventGrid from '../../components/home/EventGrid';
import BookingModal from '../../components/home/BookingModal';

import useEvents from '../../hooks/useEvents';
import { getAuthSession } from '../../utils/authStorage';

export default function HomePage() {
  const navigate = useNavigate();

  const session = getAuthSession();
  const user = session?.user;
  const isAdmin = user?.role === 'admin';

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All events');
  const [eventDate, setEventDate] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const filters = useMemo(() => {
    const params = {};

    if (search.trim()) {
      params.name = search.trim();
    }

    if (selectedCategory !== 'All events') {
      params.category = selectedCategory;
    }

    if (eventDate) {
      params.startDate = eventDate;
    }

    return params;
  }, [search, selectedCategory, eventDate]);

  // Public event listing
  const {
    events = [],
    categories = [],
    pagination,
    loading,
    error,
    refresh,
  } = useEvents(filters);

  const handleSearch = () => {
    setSearch(searchInput.trim());
  };

  // Open booking modal for authenticated users
  const handleBook = (event) => {
    if (!session?.token) {
      navigate('/login', {
        state: {
          from: `/events/${event._id}`,
        },
      });
      return;
    }

    setSelectedEvent(event);
  };

  const handleClearFilters = () => {
    setSearch('');
    setSearchInput('');
    setSelectedCategory('All events');
    setEventDate('');
  };

  const handleBookingClose = () => {
    setSelectedEvent(null);
  };

  const handleBookingSuccess = () => {
  setSelectedEvent(null);
   refresh();
  navigate('/my-bookings');
};

  return (
    <div className="min-h-screen bg-[#f8f7f2]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <HeroSection />

        <section id="events" className="pb-4 pt-12 sm:pt-14">

          {/* Events heading */}
          <div className="mb-5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#a43d70]">
              — The lineup
            </p>

            <div className="mt-1 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-3xl font-black tracking-[-0.045em] text-stone-900 sm:text-4xl">
                  Upcoming events
                  <span className="text-[#c24b86]">.</span>
                </h2>

                <p className="mt-1 text-sm text-stone-500">
                  Discover and book amazing events around you.
                </p>
              </div>

              {pagination?.total > 0 && (
                <span className="text-xs font-medium text-stone-500">
                  {pagination.total} events to explore
                </span>
              )}
            </div>
          </div>

          {/* Admin event management */}
          {isAdmin && (
            <div className="mb-5 flex justify-end">
              <Button onClick={() => navigate('/admin/events')}>
                <Plus size={16} />
                Add New Event
              </Button>
            </div>
          )}

          {/* Search and date filter */}
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={handleSearch}
            />

            <label className="flex h-12 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-600 shadow-sm">
              <CalendarDays size={15} />

              <span className="hidden sm:inline">Date</span>

              <input
                aria-label="Filter events from date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="min-w-0 bg-transparent text-xs outline-none"
              />
            </label>
          </div>

          {/* Category filters */}
          <div className="mt-3">
            <CategoryFilters
              categories={categories}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </div>

          {/* Clear filters */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-stone-500">
              Showing upcoming events
            </p>

            {(search || selectedCategory !== 'All events' || eventDate) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-semibold text-[#a43d70] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Event listing */}
          <div className="mt-3">
            {loading ? (
              <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-stone-500">
                <LoaderCircle className="animate-spin" size={20} />
                Finding events...
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="font-semibold text-red-800">
                  Couldn't load events
                </p>

                <p className="mt-1 text-sm text-red-700">
                  {error}
                </p>

                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={refresh}
                >
                  <RefreshCw size={14} />
                  Try again
                </Button>
              </div>
            ) : (
              <EventGrid
                events={events}
                onBook={handleBook}
              />
            )}
          </div>
        </section>
      </main>

      <Footer />

      {/* Booking Modal */}
      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={handleBookingClose}
          onBooked={handleBookingSuccess}
        />
      )}
    </div>
  );
}
