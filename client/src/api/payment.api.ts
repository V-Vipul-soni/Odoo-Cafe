import { api } from '../lib/axios';

export interface PaymentMethod {
  id: string;
  type: 'CASH' | 'CARD' | 'UPI';
  isEnabled: boolean;
  upiId: string | null;
}

export interface PaymentProcessData {
  paymentMethodType: 'CASH' | 'CARD' | 'UPI';
  amountPaid?: number;
  referenceNumber?: string;
}

export const paymentApi = {
  getPaymentMethods: async () => {
    const res = await api.get('/payment-methods');
    return res.data.data as PaymentMethod[];
  },

  updatePaymentMethod: async (type: string, data: { isEnabled: boolean; upiId?: string }) => {
    const res = await api.put(`/payment-methods/${type}`, data);
    return res.data.data as PaymentMethod;
  },

  getUpiPayload: async (orderId: string) => {
    const res = await api.get(`/orders/${orderId}/upi-payload`);
    return res.data.data as { payload: string };
  },

  processPayment: async (orderId: string, data: PaymentProcessData) => {
    const res = await api.post(`/orders/${orderId}/pay`, data);
    return res.data.data;
  }
};
