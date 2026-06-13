import { z } from 'zod';

export const createFloorSchema = z.object({
  name: z.string().min(1, 'Floor name is required').trim(),
});

export const createTableSchema = z.object({
  floorId: z.string().uuid('Invalid floor ID'),
  number: z.number().int().positive('Table number must be positive'),
  seats: z.number().int().positive('Seats must be positive').default(2),
});

export const updateTableSchema = z.object({
  number: z.number().int().positive('Table number must be positive').optional(),
  seats: z.number().int().positive('Seats must be positive').optional(),
});
