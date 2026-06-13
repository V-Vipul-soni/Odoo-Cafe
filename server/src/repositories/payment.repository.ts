import { prisma } from '../utils/prisma';
import { PaymentMethodType, Prisma } from '@prisma/client';

export const paymentRepository = {
  findAllPaymentMethods: async () => {
    return prisma.paymentMethod.findMany();
  },

  findPaymentMethodByType: async (type: PaymentMethodType) => {
    return prisma.paymentMethod.findUnique({
      where: { type }
    });
  },

  updatePaymentMethod: async (type: PaymentMethodType, data: { isEnabled: boolean; upiId?: string }) => {
    return prisma.paymentMethod.update({
      where: { type },
      data
    });
  },

  createPayment: async (data: Prisma.PaymentCreateInput) => {
    return prisma.payment.create({
      data
    });
  }
};
