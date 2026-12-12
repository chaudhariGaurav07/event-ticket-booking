import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import api from "../services/api";
import type { Event } from "../types";
import EventCard from "../components/EventCard";
import { useAuth } from "../context/AuthContext";

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchEvents = async (query = "") => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/events", {
        params: query ? { search: query } : {},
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
    fetchEvents(search);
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
          className="mt-7 flex max-w-xl gap-2 rounded-xl bg-white p-2"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events, venues or event codes..."
            className="min-w-0 flex-1 px-3 text-slate-800 outline-none"
          />

          <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-white">
            <Search size={18} />
            Search
          </button>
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