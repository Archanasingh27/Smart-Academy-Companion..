import { documentService } from '../services/documentService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const documentController = {
  list: asyncHandler(async (req, res) => {
    if (req.user.role === 'student') {
      const documents = await documentService.getStudentDocuments(req.user._id);
      return res.json({ success: true, count: documents.length, data: documents });
    }
    if (req.user.role === 'faculty') {
      const documents = await documentService.getFacultyDocuments(
        req.user._id,
        req.query.status,
        req.user.department
      );
      return res.json({ success: true, count: documents.length, data: documents });
    }
    const department = req.query.department || req.user.department;
    const documents = await documentService.getDepartmentDocuments(department, req.query.status);
    res.json({ success: true, count: documents.length, data: documents });
  }),

  upload: asyncHandler(async (req, res) => {
    const { type, name, facultyId, subject } = req.body;
    const doc = await documentService.upload(
      req.user,
      req.file,
      type,
      name,
      facultyId,
      subject
    );
    res.status(201).json({ success: true, message: 'Document uploaded successfully', data: doc });
  }),

  delete: asyncHandler(async (req, res) => {
    await documentService.delete(req.params.id, req.user);
    res.json({ success: true, message: 'Document deleted successfully' });
  }),

  verify: asyncHandler(async (req, res) => {
    const { status, feedback } = req.body;
    const doc = await documentService.verify(req.params.id, req.user, { status, feedback });
    res.json({ success: true, message: `Document ${status} successfully`, data: doc });
  }),
};
