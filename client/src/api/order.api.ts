import { api } from '../lib/axios';
import { Order, OrderStatus } from '../types/order.types';

export const orderApi = {
  list: async (filters?: { sessionId?: string, status?: OrderStatus, tableId?: string }): Promise<Order[]> => {
    const params = new URLSearchParams();
    if (filters?.sessionId) params.append('sessionId', filters.sessionId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.tableId) params.append('tableId', filters.tableId);
    
    const res = await api.get(`/orders?${params.toString()}`);
    return res.data.data;
  },
  getOne: async (id: string): Promise<Order> => {
    const res = await api.get(`/orders/${id}`);
    return res.data.data;
  },
  create: async (data: { tableId: string, sessionId: string, items: { productId: string, quantity: number }[] }): Promise<Order> => {
    const res = await api.post('/orders', data);
    return res.data.data;
  },
  updateItems: async (id: string, items: { productId: string, quantity: number }[]): Promise<Order> => {
    const res = await api.put(`/orders/${id}/items`, { items });
    return res.data.data;
  },
  sendToKitchen: async (id: string): Promise<Order> => {
    const res = await api.post(`/orders/${id}/send-to-kitchen`);
    return res.data.data;
  },
  cancel: async (id: string): Promise<Order> => {
    const res = await api.post(`/orders/${id}/cancel`);
    return res.data.data;
  },
  applyCoupon: async (id: string, code: string): Promise<Order> => {
    const res = await api.patch(`/orders/${id}/apply-coupon`, { code });
    return res.data.data;
  }
};
