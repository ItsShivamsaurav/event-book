import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/api';
import { api } from './api';

export const authService = {
  register: (payload: RegisterRequest) => api.post<AuthResponse>('/auth/register', payload),
  login: (payload: LoginRequest) => api.post<AuthResponse>('/auth/login', payload),
};
