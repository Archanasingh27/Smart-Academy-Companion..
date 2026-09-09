import { Router } from 'express';
import { attendanceController } from '../controllers/attendanceController.js';
import { markAttendanceRules } from '../validators/attendanceValidator.js';
import { validate } from '../middleware/validate.js';
import { protect, verifyFacultyAccess } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = Router();
router.use(protect);

router.get('/summary', authorize('student', 'faculty', 'admin'), attendanceController.getSummary);
router.get('/subject/:subject', authorize('faculty', 'admin'), attendanceController.getBySubject);
router.post('/mark', authorize('faculty', 'admin'), verifyFacultyAccess, markAttendanceRules, validate, attendanceController.markAttendance);
router.get('/student/:id', authorize('faculty', 'admin'), attendanceController.getStudentAttendance);

export default router;
