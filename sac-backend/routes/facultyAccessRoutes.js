import express from 'express';
import { facultyAccessController } from '../controllers/facultyAccessController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Faculty routes
router.post('/request', protect, requireRole('faculty'), facultyAccessController.requestAccess);
router.get('/my-access', protect, requireRole('faculty'), facultyAccessController.getMyAccess);
router.delete('/:id', protect, facultyAccessController.deleteRequest);

// Admin routes
router.get('/department-requests', protect, requireRole('admin'), facultyAccessController.getDepartmentRequests);
router.patch('/:id/review', protect, requireRole('admin'), facultyAccessController.reviewRequest);

export default router;
