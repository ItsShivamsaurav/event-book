import { CalendarDays, Plus, Ticket } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '../components/common/Button';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { EmptyState, ErrorState, LoadingSpinner } from '../components/common/States';
import { useToast } from '../contexts/ToastContext';
import {
  useAddSeats,
  useCreateEvent,
  useDeleteEvent,
  useUpcomingEvents,
  useUpdateEvent,
} from '../hooks/useEvents';
import type { CreateEventRequest, EventItem } from '../types/api';
import { getApiErrorMessage } from '../utils/api-errors';

const initialEvent: CreateEventRequest = {
  name: '',
  description: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  price: 0,
  totalSeats: 1,
};

const eventCategories = ['Technology', 'Music', 'Arts', 'Business', 'Community', 'Education', 'Health', 'Sports', 'Food & Drink', 'Other'];

export function AdminDashboardPage() {
  const eventsQuery = useUpcomingEvents();
  const createEvent = useCreateEvent();
  const deleteEvent = useDeleteEvent();
  const addSeats = useAddSeats();
  const { notify } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(initialEvent);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const updateEvent = useUpdateEvent(editing?.id ?? '');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [seatEvent, setSeatEvent] = useState<EventItem | null>(null);
  const [seatQuantity, setSeatQuantity] = useState(1);

  const events: EventItem[] = eventsQuery.data ?? [];
  const upcomingCount = events.filter(
    (event: EventItem) => new Date(event.startDate).getTime() > Date.now(),
  ).length;
  const availableSeats = events.reduce(
    (total: number, event: EventItem) => total + Number(event.availableSeats ?? 0),
    0,
  );

  function updateForm(field: keyof CreateEventRequest, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submitEvent(event: FormEvent) {
    event.preventDefault();
    const payload: CreateEventRequest = {
      ...form,
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
    };
    try {
      if (editing) {
        await updateEvent.mutateAsync(payload);
      } else {
        await createEvent.mutateAsync(payload);
      }
      notify(
        editing ? 'Event update request completed.' : 'Event creation request completed.',
        'success',
      );
      setCreateOpen(false);
      setEditing(null);
      setForm(initialEvent);
    } catch (error) {
      notify(getApiErrorMessage(error), 'error');
    }
  }

  function openCreate() {
    setEditing(null);
    setForm(initialEvent);
    setCreateOpen(true);
  }
  function openEdit(event: EventItem) {
    setEditing(event);
    setForm({
      name: event.name,
      description: event.description ?? '',
      venue: event.venue,
      category: event.category,
      startDate: event.startDate,
      endDate: event.endDate,
      price: event.price,
      totalSeats: event.totalSeats,
    });
    setCreateOpen(true);
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try {
      await deleteEvent.mutateAsync(deleteId);
      notify('Event deletion request completed.', 'success');
      setDeleteId(null);
    } catch (error) {
      notify(getApiErrorMessage(error), 'error');
    }
  }

  async function confirmAddSeats() {
    if (!seatEvent) return;
    try {
      await addSeats.mutateAsync({ id: seatEvent.id, quantity: seatQuantity });
      notify('Seat update request completed.', 'success');
      setSeatEvent(null);
    } catch (error) {
      notify(getApiErrorMessage(error), 'error');
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
      <div className="flex flex-col gap-5 border-b border-ink/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-deep">
            Administration
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Event dashboard</h1>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2" size={17} />
          Create event
        </Button>
      </div>

      {eventsQuery.isError ? (
        <div className="mt-8">
          <ErrorState message={getApiErrorMessage(eventsQuery.error)} />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-ink/10 bg-white p-5">
            <CalendarDays className="text-teal-deep" size={20} />
            <p className="mt-6 text-3xl font-semibold">{events.length}</p>
            <p className="mt-1 text-sm text-ink/55">Total events</p>
          </div>
          <div className="rounded-xl border border-ink/10 bg-white p-5">
            <CalendarDays className="text-teal-deep" size={20} />
            <p className="mt-6 text-3xl font-semibold">
              {eventsQuery.isLoading ? '—' : upcomingCount}
            </p>
            <p className="mt-1 text-sm text-ink/55">Upcoming events</p>
          </div>
          <div className="rounded-xl border border-ink/10 bg-white p-5">
            <Ticket className="text-teal-deep" size={20} />
            <p className="mt-6 text-3xl font-semibold">
              {eventsQuery.isLoading ? '—' : availableSeats}
            </p>
            <p className="mt-1 text-sm text-ink/55">Available seats</p>
          </div>
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-xl border border-ink/10 bg-white">
        <div className="border-b border-ink/10 px-5 py-4">
          <h2 className="font-semibold">Events management</h2>
        </div>
        {eventsQuery.isLoading ? (
          <LoadingSpinner />
        ) : events.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No events available"
              description="Event management data will appear when the backend endpoint is implemented."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-ink/10 bg-canvas text-xs uppercase tracking-[0.08em] text-ink/45">
                <tr>
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Venue</th>
                  <th className="px-5 py-3">Seats</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event: EventItem) => (
                  <tr key={event.id} className="border-b border-ink/8 last:border-0">
                    <td className="px-5 py-4 font-semibold">{event.name}</td>
                    <td className="px-5 py-4 text-ink/60">
                      {new Date(event.startDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-ink/60">{event.venue}</td>
                    <td className="px-5 py-4">{event.availableSeats}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(event)}
                          className="rounded border border-ink/10 px-3 py-2 hover:bg-canvas"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setSeatEvent(event)}
                          className="rounded border border-ink/10 px-3 py-2 hover:bg-canvas"
                        >
                          Add seats
                        </button>
                        <button
                          onClick={() => setDeleteId(event.id)}
                          className="rounded border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={createOpen}
        title={editing ? 'Edit event' : 'Create event'}
        onClose={() => setCreateOpen(false)}
      >
        <form onSubmit={submitEvent} className="space-y-4">
          <Input
            label="Event name"
            value={form.name}
            onChange={(event) => updateForm('name', event.target.value)}
            required
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(event) => updateForm('description', event.target.value)}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Venue"
              value={form.venue}
              onChange={(event) => updateForm('venue', event.target.value)}
              required
            />
            <label className="block text-sm font-semibold text-ink">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(event) => updateForm('category', event.target.value)}
                required
                className="mt-2 h-12 w-full rounded-md border border-ink/15 bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
              >
                <option value="" disabled>
                  Select a category
                </option>
                {eventCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Start date and time"
              type="datetime-local"
              value={form.startDate}
              onChange={(event) => updateForm('startDate', event.target.value)}
              required
            />
            <Input
              label="End date and time"
              type="datetime-local"
              value={form.endDate}
              onChange={(event) => updateForm('endDate', event.target.value)}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Ticket price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(event) => updateForm('price', Number(event.target.value))}
              required
            />
            <Input
              label="Total seats"
              type="number"
              min="1"
              value={form.totalSeats}
              onChange={(event) => updateForm('totalSeats', Number(event.target.value))}
              required
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createEvent.isPending}>
              {createEvent.isPending ? 'Submitting...' : editing ? 'Save changes' : 'Create event'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(seatEvent)} title="Add seats" onClose={() => setSeatEvent(null)}>
        <div className="space-y-5">
          <p className="text-sm text-ink/60">
            Add seats to <strong className="text-ink">{seatEvent?.name}</strong>.
          </p>
          <Input
            label="Number of seats"
            type="number"
            min="1"
            value={seatQuantity}
            onChange={(event) => setSeatQuantity(Number(event.target.value))}
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setSeatEvent(null)}>
              Cancel
            </Button>
            <Button onClick={confirmAddSeats} disabled={seatQuantity < 1 || addSeats.isPending}>
              Add seats
            </Button>
          </div>
        </div>
      </Modal>
      <ConfirmationDialog
        open={Boolean(deleteId)}
        title="Delete event?"
        description="This action cannot be undone. The backend will determine whether the event is deleted or archived."
        confirmLabel="Delete event"
        loading={deleteEvent.isPending}
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
      />
    </section>
  );
}
