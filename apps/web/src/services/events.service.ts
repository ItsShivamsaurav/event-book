import type { CreateEventRequest, EventItem, SearchEventRequest } from '../types/api';
import { api } from './api';

export const eventsService = {
  create: (payload: CreateEventRequest) => api.post<EventItem>('/events', payload),
  listUpcoming: () => api.get<EventItem[]>('/events'),
  search: (params: SearchEventRequest) => api.get<EventItem[]>('/events/search', { params }),
  getById: (id: string) => api.get<EventItem>(`/events/${id}`),
  update: (id: string, payload: Partial<CreateEventRequest>) =>
    api.put<EventItem>(`/events/${id}`, payload),
  remove: (id: string) => api.delete(`/events/${id}`),
  addSeats: (id: string, quantity: number) => api.post(`/events/${id}/add-seats`, { quantity }),
};
