import { ArrowUpRight, CalendarDays, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { EventItem } from '../../types/api';

export function EventCard({ event }: { event: EventItem }) {
  const date = new Date(event.startDate);
  return (
    <article className="group overflow-hidden rounded-xl border border-ink/10 bg-white transition hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_18px_50px_rgba(6,10,30,.08)]">
      <div className="relative h-44 bg-teal-deep p-5 text-white">
        <span className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold">
          {event.category}
        </span>
        <div className="absolute bottom-5 left-5">
          <p className="text-xs text-white/65">
            {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </p>
          <p className="mt-1 text-2xl font-semibold">{event.name}</p>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <p className="flex items-center gap-2 text-sm text-ink/65">
          <MapPin size={16} />
          {event.venue}
        </p>
        <p className="flex items-center gap-2 text-sm text-ink/65">
          <CalendarDays size={16} />
          {date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
        </p>
        <div className="flex items-end justify-between border-t border-ink/8 pt-4">
          <div>
            <p className="text-xs text-ink/45">From</p>
            <p className="text-lg font-semibold">${Number(event.price).toFixed(2)}</p>
          </div>
          <p className="flex items-center gap-1 text-xs text-ink/55">
            <Ticket size={15} />
            {event.availableSeats} seats
          </p>
        </div>
        <Link
          to={`/events/${event.id}`}
          className="flex min-h-11 items-center justify-between rounded-md border border-ink/15 px-4 text-sm font-semibold transition group-hover:border-primary group-hover:bg-primary"
        >
          View details <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}
