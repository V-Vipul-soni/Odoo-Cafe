import { api } from '../lib/axios';
import { Category } from '../types/catalog.types';

export const categoryApi = {
  list: async (): Promise<Category[]> => {
    const res = await api.get('/categories');
    return res.data.data;
  },
  create: async (data: Partial<Category>): Promise<Category> => {
    const res = await api.post('/categories', data);
    return res.data.data;
  },
  update: async (id: string, data: Partial<Category>): Promise<Category> => {
    const res = await api.put(`/categories/${id}`, data);
    return res.data.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`);
  },
};
