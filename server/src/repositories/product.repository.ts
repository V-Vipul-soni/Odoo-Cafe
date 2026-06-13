import { prisma } from '../utils/prisma';
import { Product, Prisma } from '@prisma/client';

export const productRepository = {
  findAll: async (filters?: { categoryId?: string; isActive?: string | boolean; search?: string }) => {
    const where: Prisma.ProductWhereInput = {};

    if (filters?.categoryId) {
      where.categoryId = filters.categoryId;
    }
    
    if (filters?.isActive !== undefined) {
      where.isActive = filters.isActive === 'true' || filters.isActive === true;
    }

    if (filters?.search) {
      where.name = { contains: filters.search, mode: 'insensitive' };
    }

    return prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  findById: async (id: string) => {
    return prisma.product.findUnique({
      where: { id },
      include: { category: true }
    });
  },

  findByIdStrict: async (id: string) => {
    const product = await prisma.product.findUnique({ where: { id }, include: { category: true } });
    if (!product) throw new Error('Product not found');
    return product;
  },

  create: async (data: Prisma.ProductUncheckedCreateInput) => {
    return prisma.product.create({
      data,
      include: { category: true }
    });
  },

  update: async (id: string, data: Prisma.ProductUncheckedUpdateInput) => {
    return prisma.product.update({
      where: { id },
      data,
      include: { category: true }
    });
  },

  softDelete: async (id: string) => {
    return prisma.product.update({
      where: { id },
      data: { isActive: false },
      include: { category: true }
    });
  }
};
