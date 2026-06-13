import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { sendSuccess, sendError } from '../utils/response';

export const authController = {
  signup: async (req: Request, res: Response) => {
    try {
      // Body is validated by Zod middleware
      // We rename password to passwordHash since our service expects the Prisma input shape
      const { password, ...rest } = req.body;
      const data = await authService.signup({ ...rest, passwordHash: password });
      sendSuccess(res, data, 'User created successfully', 201);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  },

  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const data = await authService.login(email, password);
      sendSuccess(res, data, 'Login successful');
    } catch (error: any) {
      if (error.message === 'Account is deactivated') {
        return sendError(res, error.message, 401);
      }
      sendError(res, error.message, 401);
    }
  },

  logout: (req: Request, res: Response) => {
    res.json({ success: true, message: 'Logged out' });
  },

  me: async (req: Request, res: Response) => {
    try {
      const userId = req.user!.userId;
      const user = await authService.getMe(userId);
      sendSuccess(res, { user }, 'User retrieved successfully');
    } catch (error: any) {
      sendError(res, error.message, 404);
    }
  },
};
