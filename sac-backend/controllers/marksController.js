import { marksService } from '../services/marksService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const marksController = {
  getMyMarks: asyncHandler(async (req, res) => {
    const marksData = await marksService.getStudentMarks(req.user._id);
    res.json({ success: true, data: marksData });
  }),

  getBySubject: asyncHandler(async (req, res) => {
    const { subject } = req.params;
    const { section, department } = req.query;
    const marks = await marksService.getBySubject(subject, section, department || req.user.department);
    res.json({ success: true, count: marks.length, data: marks });
  }),

  upsertMarks: asyncHandler(async (req, res) => {
    const { department, semester, section, subject, testNumber, testField, entries } = req.body;
    const resolvedField = testField || (testNumber ? `internal${testNumber}` : null);
    const results = await marksService.upsertMarks({
      department: department || req.user.department,
      semester,
      section,
      subject,
      testField: resolvedField,
      entries,
    });
    res.json({ success: true, message: 'Marks updated successfully', count: results.length, data: results });
  }),

  getStudentMarks: asyncHandler(async (req, res) => {
    const marks = await marksService.getStudentMarks(req.params.id);
    res.json({ success: true, data: marks });
  }),
};
