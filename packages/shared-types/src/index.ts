export interface ApiResponse<T = unknown> {
  data?: T;
  message: string;
}

export type UserRole = 'user' | 'admin';

export interface EventSummary {
  id: string;
  name: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  availableSeats: number;
  price: number;
}

export interface BookingSummary {
  id: string;
  eventId: string;
  quantity: number;
  status: 'pending' | 'confirmed' | 'cancelled';
}
