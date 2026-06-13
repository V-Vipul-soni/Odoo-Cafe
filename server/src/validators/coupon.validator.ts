import { z } from 'zod';
import { DiscountType } from '@prisma/client';

export const createCouponSchema = z.object({
  code: z.string().min(3).max(30).transform(val => val.toUpperCase()),
  discountType: z.nativeEnum(DiscountType),
  discountValue: z.number().positive(),
  isActive: z.boolean().default(true),
}).refine((data) => {
  if (data.discountType === 'PERCENTAGE' && data.discountValue > 100) {
    return false;
  }
  return true;
}, {
  message: "Percentage discount cannot exceed 100",
  path: ["discountValue"]
});

export const updateCouponSchema = z.object({
  code: z.string().min(3).max(30).transform(val => val.toUpperCase()).optional(),
  discountType: z.nativeEnum(DiscountType).optional(),
  discountValue: z.number().positive().optional(),
  isActive: z.boolean().optional(),
}).refine((data) => {
  if (data.discountType === 'PERCENTAGE' && data.discountValue && data.discountValue > 100) {
    return false;
  }
  return true;
}, {
  message: "Percentage discount cannot exceed 100",
  path: ["discountValue"]
});

export const validateCouponSchema = z.object({
  code: z.string().transform(val => val.toUpperCase()),
  orderSubtotal: z.number().min(0),
});
