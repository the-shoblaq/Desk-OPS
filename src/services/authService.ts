import { api } from './api';
import { AuthResponse } from '../types/user.types';

export const authService = {
  login: (credentials: any) => api.post<AuthResponse>('/login', credentials),
};

export const obService = {
  getAll: () => api.get<any[]>('/ob'),
  create: (data: any) => api.post<any>('/ob', data),
  update: (id: number, data: any) => api.put<any>(`/ob/${id}`, data),
};

export const dashboardService = {
  getStats: () => api.get<any>('/stats'),
};
