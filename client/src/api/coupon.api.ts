import { api } from '../lib/axios';

export type DiscountType = 'PERCENTAGE' | 'FIXED';

export interface Coupon {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: string | number;
  isActive: boolean;
  createdAt: string;
}

export const couponApi = {
  list: async (): Promise<Coupon[]> => {
    const res = await api.get('/coupons');
    return res.data.data;
  },
  create: async (data: Partial<Coupon>): Promise<Coupon> => {
    const res = await api.post('/coupons', data);
    return res.data.data;
  },
  update: async (id: string, data: Partial<Coupon>): Promise<Coupon> => {
    const res = await api.put(`/coupons/${id}`, data);
    return res.data.data;
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/coupons/${id}`);
  },
  validate: async (code: string, orderSubtotal: number): Promise<{ valid: boolean, discountAmount?: number, reason?: string }> => {
    try {
      const res = await api.post('/coupons/validate', { code, orderSubtotal });
      return res.data.data;
    } catch (err: any) {
      if (err.response?.data?.message) {
        return { valid: false, reason: err.response.data.message };
      }
      return { valid: false, reason: 'Network error validating coupon' };
    }
  }
};
