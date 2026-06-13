import { Request, Response } from 'express';
import { orderService } from '../services/order.service';
import { sendSuccess, sendError } from '../utils/response';
import { OrderStatus, KdsItemStatus } from '@prisma/client';

export const orderController = {
  list: async (req: Request, res: Response) => {
    try {
      const filters = {
        sessionId: req.query.sessionId as string,
        status: req.query.status as OrderStatus,
        tableId: req.query.tableId as string,
      };
      const data = await orderService.listOrders(filters);
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },
  getOne: async (req: Request, res: Response) => {
    try {
      const data = await orderService.getOrder(req.params.id);
      if (!data) return sendError(res, 'Order not found', 404);
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },
  create: async (req: Request, res: Response) => {
    try {
      const data = await orderService.createOrder({
        ...req.body,
        createdByUserId: req.user!.userId // from auth middleware
      });
      sendSuccess(res, data, 'Order created', 201);
    } catch (error: any) {
      if (error.message.includes('AVAILABLE') || error.message.includes('OPEN')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },
  updateItems: async (req: Request, res: Response) => {
    try {
      const data = await orderService.updateOrderItems(req.params.id, req.body.items);
      sendSuccess(res, data, 'Order items updated');
    } catch (error: any) {
      if (error.message.includes('PAID')) return sendError(res, error.message, 403);
      sendError(res, error.message, 400);
    }
  },
  sendToKitchen: async (req: Request, res: Response) => {
    try {
      const data = await orderService.sendToKitchen(req.params.id);
      sendSuccess(res, data, 'Sent to kitchen');
    } catch (error: any) {
      if (error.message.includes('Invalid status')) return sendError(res, error.message, 400);
      sendError(res, error.message, 400);
    }
  },
  updateStatus: async (req: Request, res: Response) => {
    try {
      const data = await orderService.updateOrderStatus(req.params.id, req.body.status);
      sendSuccess(res, data, 'Status updated');
    } catch (error: any) {
      if (error.message.includes('Invalid status')) return sendError(res, error.message, 400);
      if (error.message.includes('PAID')) return sendError(res, error.message, 403);
      sendError(res, error.message, 400);
    }
  },
  updateItemStatus: async (req: Request, res: Response) => {
    try {
      const data = await orderService.updateItemStatus(req.params.id, req.params.itemId, req.body.kdsStatus as KdsItemStatus);
      sendSuccess(res, data, 'Item status updated');
    } catch (error: any) {
      if (error.message.includes('PAID')) return sendError(res, error.message, 403);
      sendError(res, error.message, 400);
    }
  },
  applyCoupon: async (req: Request, res: Response) => {
    try {
      const data = await orderService.applyOrderCoupon(req.params.id, req.body.code);
      sendSuccess(res, data, 'Coupon applied');
    } catch (error: any) {
      if (error.message.includes('PAID')) return sendError(res, error.message, 403);
      sendError(res, error.message, 400);
    }
  },
  cancel: async (req: Request, res: Response) => {
    try {
      const data = await orderService.cancelOrder(req.params.id);
      sendSuccess(res, data, 'Order cancelled');
    } catch (error: any) {
      if (error.message.includes('Invalid status')) return sendError(res, error.message, 400);
      sendError(res, error.message, 400);
    }
  }
};
