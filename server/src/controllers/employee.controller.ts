import { Request, Response } from 'express';
import { employeeService } from '../services/employee.service';
import { sendSuccess, sendError } from '../utils/response';

export const employeeController = {
  list: async (req: Request, res: Response) => {
    try {
      const data = await employeeService.listEmployees();
      sendSuccess(res, data);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const { password, ...rest } = req.body;
      const data = await employeeService.createEmployee({ ...rest, passwordHash: password });
      sendSuccess(res, data, 'Employee created successfully', 201);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  changePassword: async (req: Request, res: Response) => {
    try {
      const { newPassword } = req.body;
      await employeeService.changePassword(req.user!.userId, req.params.id, newPassword);
      sendSuccess(res, null, 'Password updated successfully');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  archive: async (req: Request, res: Response) => {
    try {
      await employeeService.archiveEmployee(req.user!.userId, req.params.id);
      sendSuccess(res, null, 'Employee archived successfully');
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      await employeeService.deleteEmployee(req.user!.userId, req.params.id);
      sendSuccess(res, null, 'Employee deleted successfully');
    } catch (error: any) {
      if (error.message.includes('order history')) {
        return sendError(res, error.message, 409);
      }
      sendError(res, error.message, 400);
    }
  },
};
