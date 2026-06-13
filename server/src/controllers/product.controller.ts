import { Request, Response } from 'express';
import { catalogService } from '../services/catalog.service';
import { sendSuccess, sendError } from '../utils/response';

export const productController = {
  list: async (req: Request, res: Response) => {
    try {
      const filters = {
        categoryId: req.query.categoryId as string,
        isActive: req.query.isActive as string,
        search: req.query.search as string,
      };
      const data = await catalogService.listProducts(filters);
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const data = await catalogService.createProduct(req.body);
      sendSuccess(res, data, 'Product created successfully', 201);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const data = await catalogService.updateProduct(req.params.id, req.body);
      sendSuccess(res, data, 'Product updated successfully');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  toggleKdsVisible: async (req: Request, res: Response) => {
    try {
      const { kdsVisible } = req.body;
      if (typeof kdsVisible !== 'boolean') throw new Error('kdsVisible must be a boolean');
      const data = await catalogService.toggleKdsVisible(req.params.id, kdsVisible);
      sendSuccess(res, data, 'KDS visibility updated');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      await catalogService.deleteProduct(req.params.id);
      sendSuccess(res, null, 'Product deactivated successfully');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },
};
