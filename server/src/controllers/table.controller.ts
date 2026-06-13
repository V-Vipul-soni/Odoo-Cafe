import { Request, Response } from 'express';
import { tableService } from '../services/table.service';
import { sendSuccess, sendError } from '../utils/response';

export const tableController = {
  // Floor endpoints
  listFloors: async (req: Request, res: Response) => {
    try {
      const data = await tableService.listFloorsWithTables();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },
  createFloor: async (req: Request, res: Response) => {
    try {
      const data = await tableService.createFloor(req.body.name);
      sendSuccess(res, data, 'Floor created', 201);
    } catch (error: any) {
      if (error.message.includes('already exists')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },
  deleteFloor: async (req: Request, res: Response) => {
    try {
      await tableService.deleteFloor(req.params.id);
      sendSuccess(res, null, 'Floor deleted');
    } catch (error: any) {
      if (error.message.includes('active orders')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },

  // Table endpoints
  createTable: async (req: Request, res: Response) => {
    try {
      const data = await tableService.createTable(req.body);
      sendSuccess(res, data, 'Table created', 201);
    } catch (error: any) {
      if (error.message.includes('already exists')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },
  updateTable: async (req: Request, res: Response) => {
    try {
      const data = await tableService.updateTable(req.params.id, req.body);
      sendSuccess(res, data, 'Table updated');
    } catch (error: any) {
      if (error.message.includes('already exists')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },
  deleteTable: async (req: Request, res: Response) => {
    try {
      await tableService.deleteTable(req.params.id);
      sendSuccess(res, null, 'Table deleted');
    } catch (error: any) {
      if (error.message.includes('active order')) return sendError(res, error.message, 409);
      sendError(res, error.message, 400);
    }
  },
  getTableStatuses: async (req: Request, res: Response) => {
    try {
      const data = await tableService.getTableStatuses();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  }
};
