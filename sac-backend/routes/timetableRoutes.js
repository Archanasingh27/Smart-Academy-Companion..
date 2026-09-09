import { Router } from 'express';
import { timetableController } from '../controllers/timetableController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = Router();
router.use(protect);

router.get('/student', authorize('student', 'faculty', 'admin'), timetableController.getStudentTimetable);
router.get('/faculty', authorize('faculty', 'admin'), timetableController.getFacultyTimetable);
router.get('/department', authorize('faculty', 'admin'), timetableController.getDepartmentTimetable);
router.post('/save-day', authorize('admin', 'faculty'), timetableController.saveDaySchedule);
router.post('/period', authorize('admin', 'faculty'), timetableController.addPeriod);
router.put('/:id/period', authorize('admin', 'faculty'), timetableController.updatePeriod);
router.delete('/:id/period', authorize('admin', 'faculty'), timetableController.removePeriod);

export default router;
