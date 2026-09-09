import { Router } from 'express';
import { chatController } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = Router();
router.use(protect);

router.post('/', authorize('student'), chatController.sendMessage);

export default router;
