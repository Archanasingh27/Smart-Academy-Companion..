import { Router } from 'express';
import { marksController } from '../controllers/marksController.js';
import { protect, verifyFacultyAccess } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = Router();
router.use(protect);

router.get('/my-marks', authorize('student', 'faculty', 'admin'), marksController.getMyMarks);
router.get('/subject/:subject', authorize('faculty', 'admin'), marksController.getBySubject);
router.post('/upsert', authorize('faculty', 'admin'), verifyFacultyAccess, marksController.upsertMarks);
router.get('/student/:id', authorize('faculty', 'admin'), marksController.getStudentMarks);

export default router;
