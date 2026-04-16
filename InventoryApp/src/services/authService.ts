import { apiRequest } from './api';

type LoginResponse = {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'manager' | 'staff';
    avatar?: string;
  };
};

export const authService = {
  login(email: string, password: string) {
    return apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  },

  logout() {
    return apiRequest<{ message: string }>('/auth/logout', {
      method: 'POST',
    });
  },
};
