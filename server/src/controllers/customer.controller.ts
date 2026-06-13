import { Request, Response } from 'express';
import { customerService } from '../services/customer.service';
import { sendSuccess, sendError } from '../utils/response';

export const customerController = {
  search: async (req: Request, res: Response) => {
    try {
      const query = (req.query.search as string) || '';
      if (!query.trim()) {
        return sendSuccess(res, []);
      }
      const data = await customerService.searchCustomers(query);
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },
  
  create: async (req: Request, res: Response) => {
    try {
      const data = await customerService.createCustomer(req.body);
      sendSuccess(res, data, 'Customer created', 201);
    } catch (error: any) {
      if (error.message.includes('exists')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const data = await customerService.updateCustomer(req.params.id, req.body);
      sendSuccess(res, data, 'Customer updated');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  }
};
