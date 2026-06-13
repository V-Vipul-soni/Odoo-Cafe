import { api } from '../lib/axios';

export const sessionApi = {
  getCurrentOpen: async () => {
    // Finds the open session for the current user (if any)
    const res = await api.get('/sessions?status=OPEN');
    return res.data.data;
  }
};
