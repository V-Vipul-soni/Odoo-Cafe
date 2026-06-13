import { prisma } from '../utils/prisma';
import { Category, Prisma } from '@prisma/client';

export const categoryRepository = {
  findAll: async () => {
    return prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { products: true }
        }
      }
    });
  },
  findById: async (id: string) => {
    return prisma.category.findUnique({ where: { id } });
  },
  findByName: async (name: string) => {
    return prisma.category.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } }
    });
  },
  create: async (data: Prisma.CategoryCreateInput) => {
    return prisma.category.create({ data });
  },
  update: async (id: string, data: Prisma.CategoryUpdateInput) => {
    return prisma.category.update({
      where: { id },
      data,
    });
  },
  delete: async (id: string): Promise<void> => {
    await prisma.category.delete({ where: { id } });
  },
  count: async (): Promise<number> => {
    return prisma.category.count();
  }
};
