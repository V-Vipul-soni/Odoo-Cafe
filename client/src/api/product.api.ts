import { api } from '../lib/axios';
import { Product } from '../types/catalog.types';

export const productApi = {
  list: async (filters?: { categoryId?: string; isActive?: boolean | string; search?: string }): Promise<Product[]> => {
    const params = new URLSearchParams();
    if (filters?.categoryId) params.append('categoryId', filters.categoryId);
    if (filters?.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters?.search) params.append('search', filters.search);
    
    const res = await api.get(`/products?${params.toString()}`);
    return res.data.data;
  },
  create: async (data: Partial<Product>): Promise<Product> => {
    const res = await api.post('/products', data);
    return res.data.data;
  },
  update: async (id: string, data: Partial<Product>): Promise<Product> => {
    const res = await api.put(`/products/${id}`, data);
    return res.data.data;
  },
  toggleKdsVisible: async ({ id, kdsVisible }: { id: string, kdsVisible: boolean }): Promise<Product> => {
    const res = await api.patch(`/products/${id}/kds-visible`, { kdsVisible });
    return res.data.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`); // Soft deletes
  },
  restore: async (id: string): Promise<void> => {
    await api.put(`/products/${id}`, { isActive: true });
  }
};
