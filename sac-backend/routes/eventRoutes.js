import { Router } from 'express';
import { eventController } from '../controllers/eventController.js';
import { createEventRules } from '../validators/eventValidator.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = Router();
router.use(protect);

router.get('/', eventController.list);
router.get('/:id', eventController.getById);
router.post('/', authorize('faculty', 'admin'), createEventRules, validate, eventController.create);
router.put('/:id', authorize('faculty', 'admin'), eventController.update);
router.delete('/:id', authorize('faculty', 'admin'), eventController.delete);
router.post('/:id/register', authorize('student'), eventController.register);
router.delete('/:id/register', authorize('student'), eventController.unregister);

export default router;
