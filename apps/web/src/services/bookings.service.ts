import type { BookingItem } from '../types/api';
import { api } from './api';

function normalizeBooking(booking: any): BookingItem {
  const event = booking.event;
  return {
    ...booking,
    eventName: booking.eventName ?? event?.name,
    eventDate: booking.eventDate ?? event?.eventDate ?? event?.startDate,
    venue: booking.venue ?? event?.venue,
    bookingDate: booking.bookingDate ?? booking.bookedAt,
    status: String(booking.status).toLowerCase() as BookingItem['status'],
  };
}

export const bookingsService = {
  create: async (eventId: string, quantity: number) => {
    const response = await api.post<any>(`/events/${eventId}/book`, { quantity });
    return { ...response, data: normalizeBooking(response.data) };
  },
  findMine: async () => {
    const response = await api.get<any[]>('/bookings/me');
    return { ...response, data: response.data.map(normalizeBooking) };
  },
  cancel: async (bookingId: string) => {
    const response = await api.post<any>(`/bookings/${bookingId}/cancel`);
    return { ...response, data: normalizeBooking(response.data) };
  },
};
