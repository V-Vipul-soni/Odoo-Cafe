import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import {
  getSummary,
  getTopProducts,
  getTopCategories,
  getSalesOverTime,
} from '../controllers/report.controller';

const router = Router();

// Reports are ADMIN only
router.use(authenticate, authorize('ADMIN'));

router.get('/summary', getSummary);
router.get('/top-products', getTopProducts);
router.get('/top-categories', getTopCategories);
router.get('/sales-over-time', getSalesOverTime);

export default router;
