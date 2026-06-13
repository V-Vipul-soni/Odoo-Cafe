import { Request, Response, NextFunction } from 'express';
import { getTokenFromHeader, verifyToken } from '../utils/jwt';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const token = getTokenFromHeader(req);
  if (!token) {
    return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
  }

  req.user = decoded;
  next();
};
