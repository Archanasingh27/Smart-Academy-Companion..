import express from 'express';
import { departmentController } from '../controllers/departmentController.js';
import { protect, requireRole, requireDepartmentAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public / Authenticated read
router.get('/', protect, departmentController.getAllDepartments);
router.get('/:id', protect, departmentController.getDepartment);

// Admin-only management
router.post('/', protect, requireRole('admin'), departmentController.createDepartment);
router.put('/:id', protect, requireRole('admin'), requireDepartmentAdmin, departmentController.updateDepartment);
router.post('/:id/subjects', protect, requireRole('admin'), requireDepartmentAdmin, departmentController.addSubject);
router.post('/:id/sections', protect, requireRole('admin'), requireDepartmentAdmin, departmentController.addSection);

export default router;
