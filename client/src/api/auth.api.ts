import { api } from '../lib/axios';
import { User, LoginFormData } from '../types/auth.types';

export const authApi = {
  login: async (data: LoginFormData): Promise<{ user: User; token: string }> => {
    const response = await api.post('/auth/login', data);
    return response.data.data;
  },
  signup: async (data: any): Promise<{ user: User; token: string }> => {
    const response = await api.post('/auth/signup', data);
    return response.data.data;
  },
  getMe: async (): Promise<{ user: User }> => {
    const response = await api.get('/auth/me');
    return response.data.data;
  },
};
