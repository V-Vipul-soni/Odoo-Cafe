import { Router } from 'express';
import { employeeController } from '../controllers/employee.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { validate } from '../middleware/validate';
import { createEmployeeSchema, changePasswordSchema } from '../validators/employee.validator';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/', employeeController.list);
router.post('/', validate(createEmployeeSchema), employeeController.create);
router.put('/:id/password', validate(changePasswordSchema), employeeController.changePassword);
router.patch('/:id/archive', employeeController.archive);
router.delete('/:id', employeeController.delete);

export default router;
