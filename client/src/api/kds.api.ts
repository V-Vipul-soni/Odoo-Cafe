import { api } from '../lib/axios';
import { KDSOrderPayload } from '../types/socket.types';

export const kdsApi = {
  fetchActiveOrders: async (): Promise<KDSOrderPayload[]> => {
    const res = await api.get('/kds/orders');
    return res.data.orders;
  }
};
