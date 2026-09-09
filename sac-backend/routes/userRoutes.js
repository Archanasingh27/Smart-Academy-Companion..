import express from 'express';
import { userController } from '../controllers/userController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Profile routes (Any authenticated user)
router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, userController.updateProfile);
router.put('/change-password', protect, userController.changePassword);

// Students roster (Faculty and Admin)
router.get('/students', protect, requireRole('faculty', 'admin'), userController.getStudents);
router.get('/students/:id', protect, requireRole('faculty', 'admin'), userController.getStudentById);

// Admin-only student management
router.post('/students', protect, requireRole('admin'), userController.createStudent);
router.put('/students/:id', protect, requireRole('admin'), userController.updateStudent);
router.delete('/students/:id', protect, requireRole('admin'), userController.deleteStudent);

// Faculty list (Admin and Faculty)
router.get('/faculty', protect, requireRole('admin', 'faculty'), userController.getFaculty);

export default router;
