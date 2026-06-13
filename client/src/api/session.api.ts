import { api } from '../lib/axios';

export interface Session {
  id: string;
  openedByUserId: string;
  openedAt: string;
  closedAt: string | null;
  closingTotal: number | null;
  status: 'OPEN' | 'CLOSED';
  liveRevenue?: number;
  paidOrderCount?: number;
  openedBy?: {
    name: string;
    email: string;
  };
}

export interface ClosingSummary {
  closingTotal: number;
  paidOrderCount: number;
  totalOrderCount: number;
  cancelledOrderCount: number;
  averageOrderValue: number;
}

export const sessionApi = {
  getCurrentSession: async (): Promise<Session | null> => {
    const res = await api.get('/sessions/current');
    return res.data.data.session;
  },

  openSession: async (): Promise<Session> => {
    const res = await api.post('/sessions/open');
    return res.data.data.session;
  },

  closeSession: async (sessionId: string): Promise<{ session: Session, closingSummary: ClosingSummary }> => {
    const res = await api.post(`/sessions/${sessionId}/close`);
    return res.data.data; // { session, closingSummary }
  },

  getSessionSummary: async (sessionId: string): Promise<ClosingSummary> => {
    const res = await api.get(`/sessions/${sessionId}/summary`);
    return res.data.data.summary;
  }
};
