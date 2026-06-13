import { api } from '../lib/axios';

export type ReportRange = 'today' | 'week';

export interface ReportSummary {
  orderCount: number;
  totalRevenue: number;
  averageOrderValue: number;
  paidOrderCount: number;
  cancelledOrderCount: number;
}

export interface TopProduct {
  productId: string;
  productName: string;
  categoryName: string;
  categoryColor: string;
  quantitySold: number;
  revenue: number;
}

export interface TopCategory {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  revenue: number;
  percentage: number;
}

export interface SalesOverTime {
  label: string;
  orderCount: number;
  revenue: number;
}

export const reportApi = {
  getSummary: async (range: ReportRange): Promise<ReportSummary> => {
    const res = await api.get('/reports/summary', { params: { range } });
    return res.data.data;
  },

  getTopProducts: async (range: ReportRange, limit = 10): Promise<TopProduct[]> => {
    const res = await api.get('/reports/top-products', { params: { range, limit } });
    return res.data.data;
  },

  getTopCategories: async (range: ReportRange): Promise<TopCategory[]> => {
    const res = await api.get('/reports/top-categories', { params: { range } });
    return res.data.data;
  },

  getSalesOverTime: async (range: ReportRange): Promise<SalesOverTime[]> => {
    const res = await api.get('/reports/sales-over-time', { params: { range } });
    return res.data.data;
  },
};
