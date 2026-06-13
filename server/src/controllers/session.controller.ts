import { Request, Response, NextFunction } from 'express';
import { sessionService } from '../services/session.service';
import { sendSuccess, sendError } from '../utils/response';

export const sessionController = {
  getCurrent: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await sessionService.getCurrentSession();
      sendSuccess(res, session ? { session } : { session: null });
    } catch (error) {
      next(error);
    }
  },

  open: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.user?.role !== 'ADMIN') {
        return sendError(res, 'Only Admins can open a session', 403);
      }
      
      const session = await sessionService.openSession(req.user.userId);
      sendSuccess(res, { session }, 'Session opened successfully');
    } catch (error: any) {
      if (error.message === 'A session is already open') {
        return sendError(res, error.message, 409);
      }
      next(error);
    }
  },

  close: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (req.user?.role !== 'ADMIN') {
        return sendError(res, 'Only Admins can close a session', 403);
      }

      const { id } = req.params;
      const result = await sessionService.closeSession(id, req.user.userId);
      sendSuccess(res, result, 'Session closed successfully');
    } catch (error: any) {
      if (error.message === 'Session is not OPEN or does not exist') {
        return sendError(res, error.message, 400);
      }
      next(error);
    }
  },

  getSummary: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const summary = await sessionService.getSessionSummary(id);
      sendSuccess(res, { summary });
    } catch (error) {
      next(error);
    }
  },

  list: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sessions = await sessionService.listSessions();
      sendSuccess(res, { sessions });
    } catch (error) {
      next(error);
    }
  }
};
