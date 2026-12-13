import type { CreateEventRequest, EventItem, SearchEventRequest } from '../types/api';
import { api } from './api';

function normalizeEvent(event: any): EventItem {
  const startDate = event.startDate ?? event.eventDate;
  return {
    ...event,
    startDate,
    price: Number(event.price ?? event.ticketPrice ?? 0),
  };
}

export const eventsService = {
  create: async (payload: CreateEventRequest) => {
    const response = await api.post<EventItem>('/events', payload);
    return { ...response, data: normalizeEvent(response.data) };
  },
  listUpcoming: async () => {
    const response = await api.get<any[]>('/events');
    return { ...response, data: response.data.map(normalizeEvent) };
  },
  search: async (params: SearchEventRequest) => {
    const response = await api.get<any[]>('/events/search', { params });
    return { ...response, data: response.data.map(normalizeEvent) };
  },
  getById: async (id: string) => {
    const response = await api.get<any>(`/events/${id}`);
    return { ...response, data: normalizeEvent(response.data) };
  },
  update: async (id: string, payload: Partial<CreateEventRequest>) => {
    const response = await api.put<any>(`/events/${id}`, payload);
    return { ...response, data: normalizeEvent(response.data) };
  },
  remove: (id: string) => api.delete(`/events/${id}`),
  addSeats: (id: string, quantity: number) =>
    api.post(`/events/${id}/add-seats`, { quantity }),
  listMine: async () => {
    const response = await api.get<any[]>('/events/mine');
    return { ...response, data: response.data.map(normalizeEvent) };
  },
};
