import { Router } from 'express';
import { productController } from '../controllers/product.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../validators/product.validator';

const router = Router();

router.use(authenticate);

// List is accessible by EMPLOYEE and ADMIN
router.get('/', productController.list);

// Mutations are ADMIN only
router.use(authorize('ADMIN'));
router.post('/', validate(createProductSchema), productController.create);
router.put('/:id', validate(updateProductSchema), productController.update);
router.patch('/:id/kds-visible', productController.toggleKdsVisible);
router.delete('/:id', productController.delete);

export default router;
