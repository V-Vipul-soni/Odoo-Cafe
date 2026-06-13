import { prisma } from '../utils/prisma';
import { Prisma } from '@prisma/client';

export const couponRepository = {
  findAll: async () => {
    return prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  },
  findById: async (id: string) => {
    return prisma.coupon.findUnique({ where: { id } });
  },
  findByCode: async (code: string) => {
    // Case insensitive find
    return prisma.coupon.findFirst({
      where: {
        code: {
          equals: code,
          mode: 'insensitive'
        }
      }
    });
  },
  create: async (data: Prisma.CouponCreateInput) => {
    return prisma.coupon.create({ data });
  },
  update: async (id: string, data: Prisma.CouponUpdateInput) => {
    return prisma.coupon.update({ where: { id }, data });
  },
  delete: async (id: string) => {
    return prisma.coupon.delete({ where: { id } });
  }
};
