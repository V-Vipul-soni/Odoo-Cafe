import { categoryRepository } from '../repositories/category.repository';
import { productRepository } from '../repositories/product.repository';
import { Prisma } from '@prisma/client';

export const catalogService = {
  // Category logic
  listCategories: async () => categoryRepository.findAll(),
  createCategory: async (data: { name: string; colorHex: string }) => {
    const existing = await categoryRepository.findByName(data.name);
    if (existing) throw new Error('A category with this name already exists');
    return categoryRepository.create(data);
  },
  updateCategory: async (id: string, data: { name?: string; colorHex?: string }) => {
    if (data.name) {
      const existing = await categoryRepository.findByName(data.name);
      if (existing && existing.id !== id) throw new Error('A category with this name already exists');
    }
    return categoryRepository.update(id, data);
  },
  deleteCategory: async (id: string) => {
    try {
      await categoryRepository.delete(id);
      return true;
    } catch (error: any) {
      if (error.code === 'P2003') throw new Error('Category has products — reassign or delete them first');
      throw error;
    }
  },

  // Product logic
  listProducts: async (filters?: { categoryId?: string; isActive?: string | boolean; search?: string }) => {
    return productRepository.findAll(filters);
  },

  createProduct: async (data: Prisma.ProductUncheckedCreateInput) => {
    const category = await categoryRepository.findById(data.categoryId);
    if (!category) throw new Error('Category not found');
    return productRepository.create(data);
  },

  updateProduct: async (id: string, data: Prisma.ProductUncheckedUpdateInput) => {
    if (data.categoryId) {
      const category = await categoryRepository.findById(data.categoryId as string);
      if (!category) throw new Error('Category not found');
    }
    return productRepository.update(id, data);
  },

  toggleKdsVisible: async (id: string, kdsVisible: boolean) => {
    return productRepository.update(id, { kdsVisible });
  },

  deleteProduct: async (id: string) => {
    return productRepository.softDelete(id);
  }
};
