import { Router } from 'express';
import { sessionController } from '../controllers/session.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.use(authenticate);

router.get('/', sessionController.list);
router.get('/active', sessionController.getCurrent);
router.get('/current', sessionController.getCurrent); // Alias just in case
router.post('/open', sessionController.open);
router.post('/:id/close', sessionController.close);
router.get('/:id/summary', sessionController.getSummary);

export default router;
