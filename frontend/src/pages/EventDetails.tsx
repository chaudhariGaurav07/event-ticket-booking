
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import api from "../services/api";
import type { Event } from "../types";
import { useAuth } from "../context/AuthContext";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        setEvent(response.data.event);
      } catch {
        setError("Unable to load event details.");
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  const handleBooking = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!event) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post(`/events/${event._id}/book`, {
        tickets,
      });

      setMessage(
        `Booking confirmed! Total: ₹${response.data.booking.totalPrice}`
      );

      const updated = await api.get(`/events/${event._id}`);
      setEvent(updated.data.event);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Booking failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="p-10 text-center">Loading event...</p>;
  }

  if (!event) {
    return (
      <p role="alert" className="p-10 text-center text-red-600">
        {error || "Event not found."}
      </p>
    );
  }

  const isPast = new Date(event.date) <= new Date();
  const isSoldOut = event.availableSeats === 0;
  const maximumTickets = event.availableSeats;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10">
      <div className="grid gap-8 md:grid-cols-3">
        <section className="space-y-6 rounded-2xl border bg-white p-7 md:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
              {event.eventCode}
            </span>
            {event.category && (
              <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-sm font-medium capitalize text-slate-700">
                {event.category}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold">{event.title}</h1>

          <p className="leading-7 text-slate-600">
            {event.description}
          </p>

          <div className="space-y-4 border-t pt-5 text-slate-600">
            <p className="flex items-center gap-3">
              <CalendarDays />
              {new Date(event.date).toLocaleString()}
            </p>

            <p className="flex items-center gap-3">
              <MapPin />
              {event.venue}
            </p>

            <p className="flex items-center gap-3">
              <Ticket />
              {event.availableSeats} seats remaining
            </p>
          </div>
        </section>

        <aside className="h-fit space-y-5 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Book your tickets</h2>

          <p className="text-3xl font-bold text-indigo-600">
            ₹{event.ticketPrice}
            <span className="text-sm font-normal text-slate-500">
              {" "} / ticket
            </span>
          </p>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Number of tickets
            </label>

            <input
              type="number"
              min={1}
              max={maximumTickets}
              disabled={isPast || isSoldOut}
              value={tickets}
              onChange={(e) => {
                const value = Number(e.target.value);

                if (Number.isInteger(value)) {
                  setTickets(value);
                }
              }}
              className="w-full rounded-lg border p-3"
            />

            <p className="mt-2 text-xs text-slate-500">
              Up to {event.availableSeats} tickets available.
            </p>
          </div>

          <div className="flex justify-between border-t pt-4">
            <span className="text-slate-500">Total</span>
            <strong>₹{event.ticketPrice * tickets}</strong>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">{error}</p>
          )}

          {message && (
            <p role="status" className="text-sm text-green-700">{message}</p>
          )}

          <button
            onClick={handleBooking}
            disabled={
              submitting ||
              isPast ||
              isSoldOut ||
              tickets < 1 ||
              tickets > maximumTickets ||
              !Number.isInteger(tickets)
            }
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300"
          >
            {submitting
              ? "Booking..."
              : isPast
                ? "Event ended"
                : isSoldOut
                  ? "Sold out"
                  : "Confirm booking"}
          </button>
        </aside>
      </div>
    </main>
  );
};

export default EventDetails;
