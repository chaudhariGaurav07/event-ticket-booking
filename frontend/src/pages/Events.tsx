import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import api from "../services/api";
import type { Event } from "../types";
import EventCard from "../components/EventCard";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "workshop",
  "general",
];

const INITIAL_FILTERS = {
  search: "",
  category: "",
  venue: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchEvents = async (activeFilters = INITIAL_FILTERS) => {
    setLoading(true);
    setError("");

    try {
      const params: Record<string, string> = {};
      if (activeFilters.search.trim()) params.name = activeFilters.search.trim();
      if (activeFilters.category) params.category = activeFilters.category;
      if (activeFilters.venue.trim()) params.venue = activeFilters.venue.trim();
      if (activeFilters.startDate) params.startDate = activeFilters.startDate;
      if (activeFilters.endDate) params.endDate = activeFilters.endDate;
      if (activeFilters.minPrice !== "") params.minPrice = activeFilters.minPrice;
      if (activeFilters.maxPrice !== "") params.maxPrice = activeFilters.maxPrice;

      const hasFilters = Object.keys(params).length > 0;
      const response = await api.get(hasFilters ? "/events/search" : "/events", {
        params: hasFilters ? params : {},
      });

      setEvents(response.data.events);
    } catch {
      setError("Unable to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEvents(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    fetchEvents(INITIAL_FILTERS);
  };

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <section className="rounded-3xl bg-indigo-600 px-8 py-12 text-white">
        <p className="font-semibold text-indigo-200">
          DISCOVER EXPERIENCES
        </p>

        <h1 className="mt-3 max-w-2xl text-4xl font-bold md:text-5xl">
          Find your next unforgettable event.
        </h1>

        <p className="mt-4 max-w-xl text-indigo-100">
          Explore events, reserve your tickets, and make memories.
        </p>

        <form
          onSubmit={handleSearch}
          className="mt-7 space-y-3 rounded-2xl bg-white p-3 text-slate-800"
        >
          <div className="flex flex-wrap gap-2">
            <input
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              placeholder="Search by event name or code..."
              className="min-w-[200px] flex-1 rounded-lg border px-3 py-2.5 outline-none focus:border-indigo-500"
            />

            <select
              aria-label="Filter by category"
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
              className="rounded-lg border px-3 py-2.5 capitalize outline-none focus:border-indigo-500"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category} className="capitalize">
                  {category}
                </option>
              ))}
            </select>

            <input
              value={filters.venue}
              onChange={(e) =>
                setFilters({ ...filters, venue: e.target.value })
              }
              placeholder="Venue"
              className="w-40 rounded-lg border px-3 py-2.5 outline-none focus:border-indigo-500"
            />

            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-700"
            >
              <Search size={18} />
              Search
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-5">
            <input
              type="date"
              aria-label="Start date"
              value={filters.startDate}
              onChange={(e) =>
                setFilters({ ...filters, startDate: e.target.value })
              }
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <input
              type="date"
              aria-label="End date"
              value={filters.endDate}
              onChange={(e) =>
                setFilters({ ...filters, endDate: e.target.value })
              }
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              min="0"
              aria-label="Minimum price"
              placeholder="Min price (₹)"
              value={filters.minPrice}
              onChange={(e) =>
                setFilters({ ...filters, minPrice: e.target.value })
              }
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <input
              type="number"
              min="0"
              aria-label="Maximum price"
              placeholder="Max price (₹)"
              value={filters.maxPrice}
              onChange={(e) =>
                setFilters({ ...filters, maxPrice: e.target.value })
              }
              className="rounded-lg border px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Clear filters
            </button>
          </div>
        </form>
      </section>

      <section className="mt-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Upcoming events</h2>
            <p className="mt-1 text-sm text-slate-500">
              Find an event and reserve your seat.
            </p>
          </div>

          {user && (
            <button
              onClick={() => navigate("/my-bookings")}
              className="text-sm font-semibold text-indigo-600"
            >
              My bookings
            </button>
          )}
        </div>

        {loading && <p>Loading events...</p>}

        {error && (
          <p role="alert" className="text-red-600">{error}</p>
        )}

        {!loading && !error && events.length === 0 && (
          <p className="rounded-xl border bg-white p-8 text-center text-slate-500">
            No events found.
          </p>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                onBook={() => navigate(`/events/${event._id}`)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Events;