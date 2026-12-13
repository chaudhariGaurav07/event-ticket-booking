
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import api from "../services/api";
import type { Booking } from "../types";

const MyBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = async () => {
    try {
      const response = await api.get("/bookings/my");
      setBookings(response.data.bookings);
    } catch {
      setError("Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    setCancellingId(bookingId);
    setError("");
    setMessage("");

    try {
      await api.patch(`/bookings/${bookingId}/cancel`);

      setMessage("Booking cancelled successfully.");
      await loadBookings();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <p className="p-10 text-center">Loading bookings...</p>;
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-3xl font-bold">My Bookings</h1>

      <p className="mt-2 text-slate-500">
        View and manage your event reservations.
      </p>

      {error && (
        <p role="alert" className="mt-5 text-red-600">{error}</p>
      )}

      {message && (
        <p role="status" className="mt-5 text-green-700">{message}</p>
      )}

      {bookings.length === 0 ? (
        <div className="mt-8 rounded-2xl border bg-white p-10 text-center">
          <Ticket className="mx-auto mb-3 text-slate-400" size={35} />
          <h2 className="text-xl font-semibold">No bookings yet</h2>
          <p className="mt-2 text-slate-500">
            Explore upcoming events and book your first ticket.
          </p>
          <Link
            to="/events"
            className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-white"
          >
            Explore events
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {bookings.map((booking) => {
            const event = booking.event;
            const eventStarted =
              !event || new Date(event.date) <= new Date();

            return (
              <article
                key={booking._id}
                className="rounded-2xl border bg-white p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold">
                      {event?.title || "Event information unavailable"}
                    </h2>

                    {event && (
                      <p className="mt-2 text-sm text-slate-500">
                        {event.eventCode}
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      booking.status === "confirmed"
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <CalendarDays size={17} />
                    {event
                      ? new Date(event.date).toLocaleString()
                      : "Date unavailable"}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={17} />
                    {event?.venue || "Venue unavailable"}
                  </p>

                  <p className="flex items-center gap-2">
                    <Ticket size={17} />
                    {booking.tickets} tickets
                  </p>

                  <p>
                    Price per ticket: ₹{booking.ticketPriceSnapshot}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                  <strong className="text-lg">
                    Total: ₹{booking.totalPrice}
                  </strong>

                  {booking.status === "confirmed" && !eventStarted && (
                    <button
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancel(booking._id)}
                      className="rounded-lg border border-red-200 px-4 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {cancellingId === booking._id
                        ? "Cancelling..."
                        : "Cancel booking"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default MyBookings;
