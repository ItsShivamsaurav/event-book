import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { EmptyState, ErrorState, LoadingSpinner } from '../components/common/States';
import { useToast } from '../contexts/ToastContext';
import { useCancelBooking, useMyBookings } from '../hooks/useBookings';
import { getApiErrorMessage } from '../utils/api-errors';
import type { BookingItem } from '../types/api';

export function MyBookingsPage() {
  const { data, isLoading, isError, error } = useMyBookings();
  const cancellation = useCancelBooking();
  const { notify } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function confirmCancel() {
    if (!selectedId) return;
    try {
      await cancellation.mutateAsync(selectedId);
      notify('Booking cancelled.', 'success');
      setSelectedId(null);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), 'error');
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16">
      <div className="border-b border-ink/10 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-deep">Account</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">My bookings</h1>
      </div>
      {isLoading && <LoadingSpinner label="Loading your bookings" />}
      {isError && (
        <div className="mt-8">
          <ErrorState message={getApiErrorMessage(error)} />
        </div>
      )}
      {!isLoading && !isError && (!data || data.length === 0) && (
        <div className="mt-8">
          <EmptyState
            title="No bookings yet"
            description="Your upcoming and past bookings will appear here."
          />
        </div>
      )}
      {data && data.length > 0 && (
        <div className="mt-8 space-y-4">
          {data.map((booking: BookingItem) => (
            <article
              key={booking.id}
              className="grid gap-5 rounded-xl border border-ink/10 bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center"
            >
              <div>
                <div className="mb-3 flex items-center gap-3">
                  <h2 className="text-lg font-semibold">{booking.eventName ?? 'Event booking'}</h2>
                  <span className="rounded-full bg-mist/50 px-2.5 py-1 text-xs font-semibold capitalize">
                    {booking.status}
                  </span>
                </div>
                <div className="grid gap-2 text-sm text-ink/60 sm:grid-cols-3">
                  <p className="flex items-center gap-2">
                    <CalendarDays size={15} />
                    {booking.eventDate
                      ? new Date(booking.eventDate).toLocaleDateString()
                      : 'Date unavailable'}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin size={15} />
                    {booking.venue ?? 'Venue unavailable'}
                  </p>
                  <p className="flex items-center gap-2">
                    <Ticket size={15} />
                    {booking.quantity} ticket(s)
                  </p>
                </div>
                <p className="mt-3 text-xs text-ink/45">
                  Booking date:{' '}
                  {booking.bookingDate
                    ? new Date(booking.bookingDate).toLocaleDateString()
                    : 'Unavailable'}
                </p>
              </div>
              {booking.status !== 'cancelled' && (
                <button
                  onClick={() => setSelectedId(booking.id)}
                  className="min-h-10 rounded-md border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Cancel booking
                </button>
              )}
            </article>
          ))}
        </div>
      )}
      <ConfirmationDialog
        open={Boolean(selectedId)}
        title="Cancel this booking?"
        description="This action will cancel the booking. It may affect seat availability depending on future booking rules."
        confirmLabel="Cancel booking"
        loading={cancellation.isPending}
        onConfirm={confirmCancel}
        onClose={() => setSelectedId(null)}
      />
    </section>
  );
}
