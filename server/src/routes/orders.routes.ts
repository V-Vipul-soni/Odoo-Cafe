import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { authenticate } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { createOrderSchema, updateItemsSchema, updateStatusSchema, applyCouponSchema } from '../validators/order.validator';

const router = Router();

// KDS endpoints might be PUBLIC or require minimal auth depending on setup. Assuming PUBLIC for KDS specific status endpoints here:
router.patch('/:id/items/:itemId/status', orderController.updateItemStatus);

// All other routes authenticated
router.use(authenticate);

router.get('/', orderController.list);
router.get('/:id', orderController.getOne);

router.post('/', validate(createOrderSchema), orderController.create);
router.put('/:id/items', validate(updateItemsSchema), orderController.updateItems);

router.post('/:id/send-to-kitchen', orderController.sendToKitchen);
router.post('/:id/apply-coupon', validate(applyCouponSchema), orderController.applyCoupon);
router.patch('/:id/status', validate(updateStatusSchema), orderController.updateStatus);
router.post('/:id/cancel', orderController.cancel);

export default router;
