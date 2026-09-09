import { timetableService } from '../services/timetableService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const timetableController = {
  getStudentTimetable: asyncHandler(async (req, res) => {
    const { department, semester, section } = req.user;
    const timetable = await timetableService.getStudentTimetable(department, semester, section);
    res.json({ success: true, count: timetable.length, data: timetable });
  }),

  getFacultyTimetable: asyncHandler(async (req, res) => {
    const timetable = await timetableService.getFacultyTimetable(req.user._id);
    res.json({ success: true, count: timetable.length, data: timetable });
  }),

  getDepartmentTimetable: asyncHandler(async (req, res) => {
    const department = req.query.department || req.user.department;
    const { semester, section } = req.query;
    const timetable = await timetableService.getDepartmentTimetable(department, semester, section);
    res.json({ success: true, count: timetable.length, data: timetable });
  }),

  saveDaySchedule: asyncHandler(async (req, res) => {
    const { day, department, semester, section, periods } = req.body;
    const timetable = await timetableService.saveDaySchedule({
      day,
      department: department || req.user.department,
      semester,
      section,
      periods,
    });
    res.json({ success: true, message: 'Day schedule saved successfully', data: timetable });
  }),

  addPeriod: asyncHandler(async (req, res) => {
    const { day, period, department, semester, section } = req.body;
    const timetable = await timetableService.addPeriod(
      day,
      period,
      department || req.user.department,
      semester,
      section
    );
    res.status(201).json({ success: true, data: timetable });
  }),

  updatePeriod: asyncHandler(async (req, res) => {
    const { periodIndex, period } = req.body;
    const timetable = await timetableService.updatePeriod(req.params.id, periodIndex, period);
    res.json({ success: true, data: timetable });
  }),

  removePeriod: asyncHandler(async (req, res) => {
    const { periodIndex } = req.body;
    const timetable = await timetableService.removePeriod(req.params.id, periodIndex);
    res.json({ success: true, data: timetable });
  }),
};
