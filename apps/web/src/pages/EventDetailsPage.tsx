import { CalendarDays, MapPin, Minus, Plus, Ticket } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState, ErrorState, LoadingSpinner } from '../components/common/States';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useCreateBooking } from '../hooks/useBookings';
import { useEvent } from '../hooks/useEvents';
import { getApiErrorMessage } from '../utils/api-errors';

export function EventDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { notify } = useToast();
  const { data: event, isLoading, isError, error } = useEvent(id);
  const booking = useCreateBooking();
  const [quantity, setQuantity] = useState(1);

  const isAdmin = ['admin', 'ADMIN'].includes(user?.role ?? '');

  if (isLoading) return <LoadingSpinner label="Loading event details" />;
  if (isError)
    return (
      <section className="mx-auto max-w-5xl px-5 py-16 lg:px-8">
        <ErrorState message={getApiErrorMessage(error)} />
      </section>
    );
  if (!event)
    return (
      <section className="mx-auto max-w-5xl px-5 py-16 lg:px-8">
        <EmptyState title="Event unavailable" description="This event could not be found." />
      </section>
    );

  const available = Number(event.availableSeats ?? 0);
  const eventTime = new Date(event.startDate).getTime();
  const hasCompleted = Number.isFinite(eventTime) && eventTime <= Date.now();
  const canBook = available > 0 && !hasCompleted;

  async function book() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }
    if (!canBook) return;
    try {
      await booking.mutateAsync({ eventId: id, quantity });
      notify('Booking request completed.', 'success');
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), 'error');
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="overflow-hidden rounded-xl border border-ink/10 bg-surface">
          <div className="flex min-h-72 flex-col justify-end bg-teal-deep p-7 text-white sm:p-10">
            <span className="mb-auto w-fit rounded-full border border-white/25 px-3 py-1 text-xs font-semibold">
              {event.category}
            </span>
            <h1 className="mt-20 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
              {event.name}
            </h1>
          </div>
          <div className="p-7 sm:p-10">
            <h2 className="text-xl font-semibold">About this event</h2>
            <p className="mt-4 max-w-3xl leading-7 text-ink/60">
              {event.description || 'Event description is not available yet.'}
            </p>
          </div>
        </div>

        <aside className="h-fit rounded-xl border border-ink/10 bg-white p-6 lg:sticky lg:top-24">
          <div className="space-y-4 border-b border-ink/10 pb-6">
            <p className="flex items-start gap-3 text-sm">
              <MapPin className="mt-0.5 shrink-0 text-teal-deep" size={18} />
              <span>
                <strong className="block">Venue</strong>
                <span className="text-ink/60">{event.venue}</span>
              </span>
            </p>
            <p className="flex items-start gap-3 text-sm">
              <CalendarDays className="mt-0.5 shrink-0 text-teal-deep" size={18} />
              <span>
                <strong className="block">Date and time</strong>
                <span className="text-ink/60">
                  {new Date(event.startDate).toLocaleString(undefined, {
                    dateStyle: 'long',
                    timeStyle: 'short',
                  })}
                </span>
              </span>
            </p>
            <p className="flex items-start gap-3 text-sm">
              <Ticket className="mt-0.5 shrink-0 text-teal-deep" size={18} />
              <span>
                <strong className="block">Availability</strong>
                <span className="text-ink/60">{available} seats available</span>
              </span>
            </p>
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-ink/45">
            Ticket price
          </p>
          <p className="mt-1 text-3xl font-semibold">${Number(event.price).toFixed(2)}</p>
          {isAdmin ? (
            <p className="mt-5 rounded-md border border-teal-deep/15 bg-mist/40 p-3 text-sm font-medium text-teal-deep">
              Administrator account — manage this event from the Admin Dashboard.
            </p>
          ) : (
            <>
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold">Tickets</p>
                <div className="flex items-center justify-between rounded-md border border-ink/15 p-1">
                  <button
                    disabled={quantity <= 1 || !canBook}
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    className="rounded p-3 disabled:opacity-30"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={17} />
                  </button>
                  <span className="font-semibold" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    disabled={quantity >= available || available === 0 || !canBook}
                    onClick={() => setQuantity((value) => Math.min(available, value + 1))}
                    className="rounded p-3 disabled:opacity-30"
                    aria-label="Increase quantity"
                  >
                    <Plus size={17} />
                  </button>
                </div>
              </div>
              {!canBook && (
                <p className="mt-4 text-sm font-medium text-red-700">
                  {hasCompleted ? 'Event completed' : 'No seats are currently available.'}
                </p>
              )}
              {booking.isError && (
                <div className="mt-4">
                  <ErrorState message={getApiErrorMessage(booking.error)} />
                </div>
              )}
              <Button
                className="mt-5 w-full"
                onClick={book}
                disabled={!canBook || booking.isPending}
              >
                {booking.isPending
                  ? 'Submitting...'
                  : hasCompleted
                    ? 'Event completed'
                    : available === 0
                      ? 'No seats available'
                      : 'Book tickets'}
              </Button>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
