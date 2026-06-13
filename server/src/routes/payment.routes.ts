import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { updatePaymentMethodSchema, processPaymentSchema } from '../validators/payment.validator';

const router = Router();

// Payment Methods
router.get('/payment-methods', authenticate, paymentController.getPaymentMethods);
router.put('/payment-methods/:type', authenticate, authorize('ADMIN'), validate(updatePaymentMethodSchema), paymentController.updatePaymentMethod);

// Order Payments (Mounted in app.ts under /api/orders or handled here?)
// We will handle order payment routes in order.routes or here?
// The plan said: POST /api/orders/:id/pay
// So we should mount this router under `/api` in app.ts, but these specific routes:
router.post('/orders/:id/pay', authenticate, validate(processPaymentSchema), paymentController.processPayment);
router.get('/orders/:id/upi-payload', authenticate, paymentController.getUpiPayload);

export default router;
