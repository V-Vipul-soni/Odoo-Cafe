import { api } from '../lib/axios';
import { Floor, Table } from '../types/table.types';

export const floorApi = {
  list: async (): Promise<Floor[]> => {
    const res = await api.get('/floors');
    return res.data.data;
  },
  create: async (name: string): Promise<Floor> => {
    const res = await api.post('/floors', { name });
    return res.data.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/floors/${id}`);
  }
};

export const tableApi = {
  getOne: async (id: string): Promise<Table> => {
    const res = await api.get(`/tables/${id}`);
    return res.data.data;
  },
  create: async (data: Partial<Table>): Promise<Table> => {
    const res = await api.post('/tables', data);
    return res.data.data;
  },
  update: async (id: string, data: Partial<Table>): Promise<Table> => {
    const res = await api.put(`/tables/${id}`, data);
    return res.data.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/tables/${id}`);
  },
  getStatus: async (): Promise<Table[]> => {
    const res = await api.get('/tables/status');
    return res.data.data;
  }
};
