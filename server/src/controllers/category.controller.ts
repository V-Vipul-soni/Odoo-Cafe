import { Request, Response } from 'express';
import { catalogService } from '../services/catalog.service';
import { sendSuccess, sendError } from '../utils/response';

export const categoryController = {
  list: async (req: Request, res: Response) => {
    try {
      const data = await catalogService.listCategories();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const data = await catalogService.createCategory(req.body);
      sendSuccess(res, data, 'Category created successfully', 201);
    } catch (error: any) {
      if (error.message.includes('already exists')) {
        return sendError(res, error.message, 409);
      }
      sendError(res, error.message, 400);
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const data = await catalogService.updateCategory(req.params.id, req.body);
      sendSuccess(res, data, 'Category updated successfully');
    } catch (error: any) {
      if (error.message.includes('already exists')) {
        return sendError(res, error.message, 409);
      }
      sendError(res, error.message, 400);
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      await catalogService.deleteCategory(req.params.id);
      sendSuccess(res, null, 'Category deleted successfully');
    } catch (error: any) {
      if (error.message.includes('Category has products')) {
        return sendError(res, error.message, 409);
      }
      sendError(res, error.message, 400);
    }
  },
};
