import { Router } from 'express';
import { kdsController } from '../controllers/kds.controller';

const router = Router();

// PUBLIC KDS endpoint to fetch active orders
router.get('/orders', kdsController.listActiveOrders);

export default router;
