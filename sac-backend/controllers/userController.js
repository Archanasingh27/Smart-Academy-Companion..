import { userService } from '../services/userService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const userController = {
  getProfile: asyncHandler(async (req, res) => {
    const user = await userService.getProfile(req.user._id);
    res.json({ success: true, data: user });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const user = await userService.updateProfile(req.user._id, req.body);
    res.json({ success: true, data: user });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const result = await userService.changePassword(req.user._id, currentPassword, newPassword);
    res.json({ success: true, ...result });
  }),

  getStudents: asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    else if (req.user.role === 'admin' && req.user.department) filter.department = req.user.department;
    
    if (req.query.semester) filter.semester = Number(req.query.semester);
    if (req.query.section) filter.section = req.query.section;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { rollNo: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const students = await userService.getStudents(filter);
    res.json({ success: true, count: students.length, data: students });
  }),

  getStudentById: asyncHandler(async (req, res) => {
    const student = await userService.getStudentById(req.params.id);
    res.json({ success: true, data: student });
  }),

  getFaculty: asyncHandler(async (req, res) => {
    const department = req.query.department || (req.user.role === 'admin' ? req.user.department : null);
    const faculty = await userService.getFaculty(department);
    res.json({ success: true, count: faculty.length, data: faculty });
  }),

  createStudent: asyncHandler(async (req, res) => {
    const student = await userService.createStudent(req.body);
    res.status(201).json({ success: true, data: student });
  }),

  updateStudent: asyncHandler(async (req, res) => {
    const student = await userService.updateStudent(req.params.id, req.body);
    res.json({ success: true, data: student });
  }),

  deleteStudent: asyncHandler(async (req, res) => {
    await userService.deleteStudent(req.params.id);
    res.json({ success: true, message: 'Student deleted successfully' });
  }),
};
