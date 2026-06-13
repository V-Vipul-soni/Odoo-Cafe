import { Router } from 'express';
import { tableController } from '../controllers/table.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createTableSchema, updateTableSchema } from '../validators/table.validator';

const router = Router();

router.use(authenticate);

// Lightweight polling endpoint for POS (EMPLOYEE & ADMIN)
router.get('/status', tableController.getTableStatuses);

// Admin only mutations
router.use(authorize('ADMIN'));
router.post('/', validate(createTableSchema), tableController.createTable);
router.put('/:id', validate(updateTableSchema), tableController.updateTable);
router.delete('/:id', tableController.deleteTable);

export default router;
