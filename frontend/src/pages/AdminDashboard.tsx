import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import api from "../services/api";
import type { Event } from "../types";
import { Trash2, Plus } from "lucide-react";

const CATEGORIES = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "workshop",
  "general",
];

const INITIAL_FORM = {
  title: "",
  eventCode: "",
  description: "",
  category: "conference",
  date: "",
  venue: "",
  totalSeats: 100,
  ticketPrice: 500,
};

function AdminDashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  async function loadEvents() {
    try {
      const response = await api.get("/events", {
        params: { includePast: "true" },
      });
      setEvents(response.data.events);
    } catch {
      setError("Unable to load events.");
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function handleCreate(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post("/events", {
        ...form,
        date: new Date(form.date).toISOString(),
        totalSeats: Number(form.totalSeats),
        ticketPrice: Number(form.ticketPrice),
      });

      setMessage("Event created successfully.");
      setForm(INITIAL_FORM);
      await loadEvents();
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Unable to create event.";
      setError(errorMsg);
    }
  }

  const handleEdit = (event: Event) => {
    setEditingId(event._id);

    // Convert the event date to the local datetime input format.
    const localDate = new Date(
      new Date(event.date).getTime() -
        new Date(event.date).getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 16);

    setForm({
      title: event.title,
      eventCode: event.eventCode,
      description: event.description,
      category: event.category || "general",
      date: localDate,
      venue: event.venue,
      totalSeats: event.totalSeats,
      ticketPrice: event.ticketPrice,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdate = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingId) return;

    setError("");
    setMessage("");

    try {
      await api.put(`/events/${editingId}`, {
        ...form,
        date: new Date(form.date).toISOString(),
        totalSeats: Number(form.totalSeats),
        ticketPrice: Number(form.ticketPrice),
      });

      setMessage("Event updated successfully.");
      setEditingId(null);
      setForm(INITIAL_FORM);

      await loadEvents();
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Unable to update event.";
      setError(errorMsg);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
  };

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/events/${id}`);
      if (editingId === id) {
        cancelEdit();
      }
      setMessage("Event deleted successfully.");
      await loadEvents();
    } catch {
      setError("Unable to delete event.");
    }
  }

  async function handleAddSeats(id: string) {
    const seats = Number(seatsToAdd[id]);
    if (!Number.isInteger(seats) || seats < 1) {
      setError("Please enter a valid whole number of seats (at least 1).");
      return;
    }

    setError("");
    setMessage("");

    try {
      await api.post(`/events/${id}/add-seats`, { seats });
      setMessage(`Added ${seats} seats successfully.`);
      setSeatsToAdd((prev) => ({ ...prev, [id]: 0 }));
      await loadEvents();
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Unable to add seats.";
      setError(errorMsg);
    }
  }

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-5 py-10">
      <div>
        <p className="font-semibold text-indigo-600">ADMIN PANEL</p>
        <h1 className="mt-2 text-3xl font-bold">Event Management</h1>
        <p className="mt-2 text-slate-500">
          Create and manage events and ticket availability.
        </p>
      </div>

      {message && (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-600">
          {error}
        </p>
      )}

      <form
        onSubmit={editingId ? handleUpdate : handleCreate}
        className="grid gap-4 rounded-2xl border bg-white p-6 md:grid-cols-2"
      >
        <h2 className="md:col-span-2 text-xl font-bold">
          {editingId ? "Update event" : "Create a new event"}
        </h2>

        <input
          type="text"
          required
          placeholder="Event title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-lg border p-3"
        />

        <input
          type="text"
          required
          placeholder="Event code"
          value={form.eventCode}
          onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
          className="rounded-lg border p-3"
        />

        <select
          aria-label="Event category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded-lg border p-3 capitalize"
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category} className="capitalize">
              {category}
            </option>
          ))}
        </select>

        <textarea
          required
          placeholder="Event description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="rounded-lg border p-3 md:col-span-2"
        />

        <input
          required
          type="datetime-local"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="rounded-lg border p-3"
        />

        <input
          type="text"
          required
          placeholder="Venue"
          value={form.venue}
          onChange={(e) => setForm({ ...form, venue: e.target.value })}
          className="rounded-lg border p-3"
        />

        <input
          required
          type="number"
          min="1"
          placeholder="Total seats"
          value={form.totalSeats}
          onChange={(e) =>
            setForm({ ...form, totalSeats: Number(e.target.value) })
          }
          className="rounded-lg border p-3"
        />

        <input
          required
          type="number"
          min="0"
          placeholder="Ticket price"
          value={form.ticketPrice}
          onChange={(e) =>
            setForm({ ...form, ticketPrice: Number(e.target.value) })
          }
          className="rounded-lg border p-3"
        />

        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-700 md:col-span-2"
        >
          <Plus size={18} />
          {editingId ? "Save Changes" : "Create Event"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={cancelEdit}
            className="rounded-lg border p-3 md:col-span-2"
          >
            Cancel editing
          </button>
        )}
      </form>

      <section className="overflow-hidden rounded-2xl border bg-white">
        <div className="border-b p-5">
          <h2 className="text-xl font-bold">Existing events</h2>
        </div>

        {events.length === 0 ? (
          <p className="p-6 text-slate-500">No events available.</p>
        ) : (
          <div className="divide-y">
            {events.map((event) => (
              <div
                key={event._id}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <h3 className="font-semibold">{event.title}</h3>
                  <p className="text-sm text-slate-500">
                    {event.eventCode} ·{" "}
                    <span className="capitalize">{event.category || "general"}</span> ·{" "}
                    {event.availableSeats}/{event.totalSeats} seats available
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="1"
                      placeholder="+Seats"
                      aria-label={`Add seats for ${event.title}`}
                      value={seatsToAdd[event._id] || ""}
                      onChange={(e) =>
                        setSeatsToAdd((prev) => ({
                          ...prev,
                          [event._id]: Number(e.target.value),
                        }))
                      }
                      className="w-24 rounded-lg border px-2.5 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSeats(event._id)}
                      className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      Add seats
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEdit(event)}
                    className="rounded-lg border px-3 py-2 text-sm font-medium hover:bg-slate-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(event._id)}
                    aria-label={`Delete ${event.title}`}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;
