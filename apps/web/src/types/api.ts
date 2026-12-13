export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface EventItem {
  id: string;
  eventCode?: string;
  name: string;
  description?: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
}

export interface CreateEventRequest {
  eventCode?: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  startDate: string;
  endDate: string;
  price: number;
  totalSeats: number;
}

export interface SearchEventRequest {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface BookingItem {
  id: string;
  eventId: string;
  eventName?: string;
  eventDate?: string;
  venue?: string;
  quantity: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  bookingDate?: string;
}

export interface AuthResponse {
  accessToken?: string;
  token?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role?: 'user' | 'admin' | 'USER' | 'ADMIN';
  };
}
