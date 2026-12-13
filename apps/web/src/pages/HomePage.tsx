import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState, ErrorState, LoadingSpinner } from '../components/common/States';
import { EventCard } from '../components/events/EventCard';
import { useUpcomingEvents } from '../hooks/useEvents';
import { getApiErrorMessage } from '../utils/api-errors';
import type { EventItem } from '../types/api';

const categories = ['All', 'Technology', 'Music', 'Arts', 'Business', 'Community', 'Education', 'Other'];

export function HomePage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const { data, isLoading, isError, error } = useUpcomingEvents();
  const location = useLocation();
  const navigate = useNavigate();

  function exploreEvents() {
    navigate('/#explore');
    window.requestAnimationFrame(() => {
      document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const events = useMemo(() => {
    const list: EventItem[] = data ?? [];
    return list.filter((event: EventItem) => {
      const matchesSearch =
        !search ||
        `${event.name} ${event.venue} ${event.category}`
          .toLowerCase()
          .includes(search.toLowerCase());
      const matchesCategory = category === 'All' || event.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [category, data, search]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (location.hash !== '#explore' && params.get('view') !== 'explore') return;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById('explore')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.search]);

  return (
    <>
      <section className="border-b border-ink/10 bg-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-[1.15fr_.85fr] lg:px-8 lg:py-24">
          <div>
            <p className="mb-5 inline-flex rounded-full border border-teal-deep/15 bg-mist/45 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-teal-deep">
              Find your next experience
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-7xl">
              Discover events.{' '}
              <span className="font-display italic text-teal-deep">Book tickets.</span> Create
              experiences.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-ink/60">
              Explore gatherings that inspire, teach, and bring people together.
            </p>
            <Button className="mt-9" onClick={exploreEvents}>
              Explore events <ArrowRight className="ml-2" size={17} />
            </Button>
          </div>
          <div className="relative min-h-72 overflow-hidden rounded-xl bg-teal-deep p-8 text-white lg:min-h-96">
            <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full border border-primary/30" />
            <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-primary/10" />
            <div className="relative flex h-full flex-col justify-between">
              <p className="text-sm uppercase tracking-[0.18em] text-primary">Upcoming</p>
              <div>
                <p className="font-display text-4xl leading-tight">
                  One platform.
                  <br />
                  Every experience.
                </p>
                <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">
                  Browse, reserve, and manage event tickets with a simple and dependable experience.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="explore" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-ink/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-deep">Discover</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Upcoming events
            </h2>
          </div>
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3.5 top-3 text-ink/40" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events or venues"
              className="h-12 w-full rounded-md border border-ink/15 bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
            />
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto py-6">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition ${category === item ? 'border-ink bg-ink text-white' : 'border-ink/10 bg-white hover:border-ink/30'}`}
            >
              {item}
            </button>
          ))}
        </div>

        {isLoading && <LoadingSpinner label="Loading upcoming events" />}
        {isError && <ErrorState message={getApiErrorMessage(error)} />}
        {!isLoading && !isError && events.length === 0 && (
          <EmptyState
            title="No events to show"
            description="Events will appear here as soon as the event API becomes available."
          />
        )}
        {events.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event: EventItem) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
