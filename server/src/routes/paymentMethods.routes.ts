import { Router } from 'express';
import { sendSuccess } from '../utils/response';

const router = Router();

router.get('/', (req, res) => {
  sendSuccess(res, [], 'paymentMethods route placeholder');
});

export default router;
