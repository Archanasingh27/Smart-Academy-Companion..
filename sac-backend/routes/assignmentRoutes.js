import { Router } from 'express';
import { assignmentController } from '../controllers/assignmentController.js';
import { createAssignmentRules } from '../validators/assignmentValidator.js';
import { validate } from '../middleware/validate.js';
import { protect, verifyFacultyAccess } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import { upload } from '../config/multer.js';

const router = Router();
router.use(protect);

router.get('/', assignmentController.list);
router.get('/:id', assignmentController.getById);
router.post('/', authorize('faculty', 'admin'), upload.single('file'), verifyFacultyAccess, assignmentController.create);
router.put('/:id', authorize('faculty', 'admin'), assignmentController.update);
router.delete('/:id', authorize('faculty', 'admin'), assignmentController.delete);
router.post('/:id/submit', authorize('student'), upload.single('file'), assignmentController.submit);
router.put('/:id/grade/:studentId', authorize('faculty', 'admin'), assignmentController.grade);

export default router;
