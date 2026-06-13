import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long').trim(),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid 6-character hex color code (e.g., #3B82F6)'),
});

export const updateCategorySchema = createCategorySchema.partial();
