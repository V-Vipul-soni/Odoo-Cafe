import { z } from 'zod';
import { PaymentMethodType } from '@prisma/client';

export const updatePaymentMethodSchema = z.object({
  isEnabled: z.boolean(),
  upiId: z.string().optional()
});

export const processPaymentSchema = z.object({
  paymentMethodType: z.nativeEnum(PaymentMethodType),
  amountPaid: z.number().positive().optional(),
  referenceNumber: z.string().optional()
});
