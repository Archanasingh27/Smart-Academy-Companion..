import { Router } from 'express';
import { doubtController } from '../controllers/doubtController.js';
import { createDoubtRules, replyDoubtRules } from '../validators/doubtValidator.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = Router();
router.use(protect);

router.get('/', doubtController.list);
router.post('/', authorize('student'), createDoubtRules, validate, doubtController.create);
router.put('/:id/reply', authorize('faculty', 'admin'), replyDoubtRules, validate, doubtController.reply);

export default router;
