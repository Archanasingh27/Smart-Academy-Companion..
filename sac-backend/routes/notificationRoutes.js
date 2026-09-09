import { Router } from 'express';
import { notificationController } from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', notificationController.list);
router.put('/read-all', notificationController.markAllRead);
router.patch('/read-all', notificationController.markAllRead);
router.put('/:id/read', notificationController.markRead);
router.patch('/:id/read', notificationController.markRead);
router.delete('/:id', notificationController.delete);

export default router;
