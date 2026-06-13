import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';

export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const fields: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fields[err.path[0].toString()] = err.message;
          }
        });
        return res.status(400).json({ success: false, fields });
      }
      next(error);
    }
  };
};
