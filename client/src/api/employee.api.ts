import { api } from '../lib/axios';
import { User } from '../types/auth.types';

export const employeeApi = {
  list: async (): Promise<User[]> => {
    const res = await api.get('/employees');
    return res.data.data;
  },
  create: async (data: any): Promise<User> => {
    const res = await api.post('/employees', data);
    return res.data.data;
  },
  changePassword: async (id: string, newPassword: string): Promise<void> => {
    await api.put(`/employees/${id}/password`, { newPassword });
  },
  archive: async (id: string): Promise<void> => {
    await api.patch(`/employees/${id}/archive`);
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/employees/${id}`);
  },
};
