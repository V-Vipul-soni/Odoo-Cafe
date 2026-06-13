import { Request, Response, NextFunction } from 'express';
import { orderService } from '../services/order.service';

export const kdsController = {
  listActiveOrders: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const activeOrders = await orderService.listKdsOrders();
      
      const orders = activeOrders.map(order => ({
        orderId: order.id,
        orderNumber: order.id.substring(0, 8),
        tableNumber: order.table.number.toString(),
        floorName: order.table.floor.name,
        items: order.items.map(item => ({
          id: item.id,
          productName: item.product.name,
          quantity: item.quantity,
          kdsStatus: item.kdsStatus
        })),
        status: order.status,
        createdAt: order.createdAt
      }));

      res.json({ orders });
    } catch (error) {
      next(error);
    }
  }
};
