import { Request, Response } from 'express';
import { couponService } from '../services/coupon.service';
import { sendSuccess, sendError } from '../utils/response';

export const couponController = {
  list: async (req: Request, res: Response) => {
    try {
      const data = await couponService.listCoupons();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },
  create: async (req: Request, res: Response) => {
    try {
      const data = await couponService.createCoupon(req.body);
      sendSuccess(res, data, 'Coupon created', 201);
    } catch (error: any) {
      if (error.message.includes('already exists')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },
  update: async (req: Request, res: Response) => {
    try {
      const data = await couponService.updateCoupon(req.params.id, req.body);
      sendSuccess(res, data, 'Coupon updated');
    } catch (error: any) {
      if (error.message.includes('already exists')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },
  delete: async (req: Request, res: Response) => {
    try {
      await couponService.deleteCoupon(req.params.id);
      sendSuccess(res, null, 'Coupon deleted');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },
  validate: async (req: Request, res: Response) => {
    try {
      const { code, orderSubtotal } = req.body;
      const data = await couponService.validateCoupon(code, orderSubtotal);
      
      if (!data.valid) {
        return sendError(res, data.reason || 'Invalid coupon', 400);
      }
      
      sendSuccess(res, data, 'Coupon valid');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  }
};
