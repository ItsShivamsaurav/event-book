import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateEventRequest, SearchEventRequest } from '../types/api';
import { eventsService } from '../services/events.service';

export function useUpcomingEvents() {
  return useQuery({
    queryKey: ['events', 'upcoming'],
    queryFn: async () => (await eventsService.listUpcoming()).data,
  });
}

export function useSearchEvents(params: SearchEventRequest) {
  return useQuery({
    queryKey: ['events', 'search', params],
    queryFn: async () => (await eventsService.search(params)).data,
  });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: ['events', id],
    queryFn: async () => (await eventsService.getById(id)).data,
    enabled: Boolean(id),
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEventRequest) => eventsService.create(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useUpdateEvent(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CreateEventRequest>) => eventsService.update(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => eventsService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useAddSeats() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      eventsService.addSeats(id, quantity),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useAdminEvents() {
  return useQuery({
    queryKey: ['events', 'mine'],
    queryFn: async () => (await eventsService.listMine()).data,
  });
}
