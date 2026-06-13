import { api } from '../lib/axios';
import { Customer } from '../types/customer.types';

export const customerApi = {
  search: async (query: string): Promise<Customer[]> => {
    if (!query.trim()) return [];
    const res = await api.get(`/customers?search=${encodeURIComponent(query)}`);
    return res.data.data;
  },
  create: async (data: { name: string, email?: string, phone?: string }): Promise<Customer> => {
    const res = await api.post('/customers', data);
    return res.data.data;
  }
};
