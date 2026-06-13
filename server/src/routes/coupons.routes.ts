import { Router } from 'express';
import { couponController } from '../controllers/coupon.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createCouponSchema, updateCouponSchema, validateCouponSchema } from '../validators/coupon.validator';

const router = Router();

router.use(authenticate);

// Employee & Admin validation endpoint for POS Cart
router.post('/validate', validate(validateCouponSchema), couponController.validate);

// Admin only CRUD
router.use(authorize('ADMIN'));
router.get('/', couponController.list);
router.post('/', validate(createCouponSchema), couponController.create);
router.put('/:id', validate(updateCouponSchema), couponController.update);
router.delete('/:id', couponController.delete);

export default router;
