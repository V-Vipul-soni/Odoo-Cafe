import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  categoryId: z.string().uuid('Invalid category ID'),
  price: z.number().positive('Price must be greater than 0'),
  uom: z.string().min(1, 'UOM is required').default('pcs'),
  taxRate: z.number().min(0).max(100).default(5.00),
  description: z.string().optional().nullable(),
  kdsVisible: z.boolean().default(true),
});

export const updateProductSchema = createProductSchema.partial();
