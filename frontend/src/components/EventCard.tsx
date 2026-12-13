import { CalendarDays, MapPin, Ticket } from "lucide-react";
import type { Event } from "../types";

interface EventCardProps {
  event: Event;
  onBook?: (event: Event) => void;
}

const EventCard = ({ event, onBook }: EventCardProps) => {
  const eventDate = new Date(event.date);
  const isPast = eventDate <= new Date();
  const soldOut = event.availableSeats === 0;

  return (
    <article className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {event.eventCode}
          </span>
          {event.category && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
              {event.category}
            </span>
          )}
        </div>

        <span className="text-lg font-bold">
          ₹{event.ticketPrice}
        </span>
      </div>

      <h2 className="text-xl font-bold">{event.title}</h2>

      <p className="mt-2 line-clamp-2 text-sm text-slate-500">
        {event.description}
      </p>

      <div className="mt-5 space-y-3 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <CalendarDays size={17} />
          {eventDate.toLocaleString()}
        </p>

        <p className="flex items-center gap-2">
          <MapPin size={17} />
          {event.venue}
        </p>

        <p className="flex items-center gap-2">
          <Ticket size={17} />
          {event.availableSeats} seats available
        </p>
      </div>

      <button
        disabled={isPast || soldOut || !onBook}
        onClick={() => onBook?.(event)}
        className="mt-6 w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isPast
          ? "Event ended"
          : soldOut
            ? "Sold out"
            : "Book tickets"}
      </button>
    </article>
  );
};

export default EventCard;