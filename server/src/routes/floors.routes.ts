import { Router } from 'express';
import { tableController } from '../controllers/table.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createFloorSchema } from '../validators/table.validator';

const router = Router();

router.use(authenticate);

// Accessible by POS (EMPLOYEE & ADMIN)
router.get('/', tableController.listFloors);

// Admin only mutations
router.use(authorize('ADMIN'));
router.post('/', validate(createFloorSchema), tableController.createFloor);
router.delete('/:id', tableController.deleteFloor);

export default router;
