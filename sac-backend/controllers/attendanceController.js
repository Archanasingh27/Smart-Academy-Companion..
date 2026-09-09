import { attendanceService } from '../services/attendanceService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const attendanceController = {
  getSummary: asyncHandler(async (req, res) => {
    const summary = await attendanceService.getStudentSummary(req.user._id);
    res.json({ success: true, data: summary });
  }),

  getBySubject: asyncHandler(async (req, res) => {
    const { subject } = req.params;
    const { date, section, department } = req.query;
    if (!date) {
      const summary = await attendanceService.getSubjectSectionSummary(
        subject,
        section,
        department || req.user.department
      );
      return res.json({ success: true, count: summary.length, data: summary });
    }
    const records = await attendanceService.getBySubjectAndDate(
      subject,
      date,
      section,
      department || req.user.department
    );
    res.json({ success: true, count: records.length, data: records });
  }),

  markAttendance: asyncHandler(async (req, res) => {
    const { department, semester, section, subject, date, entries } = req.body;
    const result = await attendanceService.markAttendance({
      department: department || req.user.department,
      semester,
      section,
      subject,
      date: date || new Date(),
      entries,
      markedBy: req.user._id,
    });
    res.json({ success: true, message: 'Attendance marked successfully', data: result });
  }),

  getStudentAttendance: asyncHandler(async (req, res) => {
    const summary = await attendanceService.getStudentAttendance(req.params.id);
    res.json({ success: true, data: summary });
  }),
};
