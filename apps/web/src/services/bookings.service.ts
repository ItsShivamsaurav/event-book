import type { BookingItem } from '../types/api';
import { api } from './api';

export const bookingsService = {
  create: (eventId: string, quantity: number) =>
    api.post<BookingItem>(`/events/${eventId}/book`, { quantity }),
  findMine: () => api.get<BookingItem[]>('/bookings/me'),
  cancel: (bookingId: string) => api.post<BookingItem>(`/bookings/${bookingId}/cancel`),
};
