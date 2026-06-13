import { categoryRepository } from '../repositories/category.repository';
import { Prisma } from '@prisma/client';

export const catalogService = {
  listCategories: async () => {
    return categoryRepository.findAll();
  },

  createCategory: async (data: { name: string; colorHex: string }) => {
    const existing = await categoryRepository.findByName(data.name);
    if (existing) {
      throw new Error('A category with this name already exists');
    }
    return categoryRepository.create(data);
  },

  updateCategory: async (id: string, data: { name?: string; colorHex?: string }) => {
    if (data.name) {
      const existing = await categoryRepository.findByName(data.name);
      if (existing && existing.id !== id) {
        throw new Error('A category with this name already exists');
      }
    }
    return categoryRepository.update(id, data);
  },

  deleteCategory: async (id: string) => {
    try {
      await categoryRepository.delete(id);
      return true;
    } catch (error: any) {
      // Prisma error P2003: Foreign key constraint failed
      if (error.code === 'P2003') {
        throw new Error('Category has products — reassign or delete them first');
      }
      throw error;
    }
  },
};
