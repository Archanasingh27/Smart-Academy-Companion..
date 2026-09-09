import { assignmentService } from '../services/assignmentService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const assignmentController = {
  list: asyncHandler(async (req, res) => {
    const assignments = await assignmentService.list(req.user, req.query);
    res.json({ success: true, count: assignments.length, data: assignments });
  }),

  getById: asyncHandler(async (req, res) => {
    const assignment = await assignmentService.getById(req.params.id);
    res.json({ success: true, data: assignment });
  }),

  create: asyncHandler(async (req, res) => {
    const fileUrl = req.file ? `/uploads/assignments/${req.file.filename}` : (req.body.fileUrl || '');
    const fileSize = req.file ? `${(req.file.size / 1024).toFixed(1)} KB` : (req.body.fileSize || '');
    const assignment = await assignmentService.create(
      { ...req.body, fileUrl, fileSize },
      req.user
    );
    res.status(201).json({ success: true, data: assignment });
  }),

  update: asyncHandler(async (req, res) => {
    const assignment = await assignmentService.update(req.params.id, req.body, req.user);
    res.json({ success: true, data: assignment });
  }),

  delete: asyncHandler(async (req, res) => {
    await assignmentService.delete(req.params.id, req.user);
    res.json({ success: true, message: 'Assignment deleted' });
  }),

  submit: asyncHandler(async (req, res) => {
    const fileUrl = req.file ? `/uploads/assignments/${req.file.filename}` : (req.body.fileUrl || '');
    const assignment = await assignmentService.submit(req.params.id, req.user, {
      fileUrl,
      textSubmission: req.body.textSubmission,
    });
    res.json({ success: true, message: 'Assignment submitted successfully', data: assignment });
  }),

  grade: asyncHandler(async (req, res) => {
    const { grade, feedback } = req.body;
    const assignment = await assignmentService.grade(
      req.params.id,
      req.params.studentId,
      { grade, feedback }
    );
    res.json({ success: true, message: 'Submission graded successfully', data: assignment });
  }),
};
