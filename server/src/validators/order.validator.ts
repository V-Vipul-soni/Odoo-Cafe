import { z } from 'zod';

export const createOrderSchema = z.object({
  tableId: z.string().uuid('Invalid table ID'),
  sessionId: z.string().uuid('Invalid session ID'),
  customerId: z.string().uuid().optional(),
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().positive()
  })).min(1, 'Order must contain at least one item')
});

export const updateItemsSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().positive()
  })).min(1, 'Order must contain at least one item')
});

export const applyCouponSchema = z.object({
  code: z.string().min(1)
});

export const updateStatusSchema = z.object({
  status: z.enum(['DRAFT', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'PAID', 'CANCELLED'])
});
