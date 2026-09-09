import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/userRepository.js';
import FacultyAccess from '../models/FacultyAccess.js';
import { ApiError } from '../utils/ApiError.js';

export const userService = {
  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  },

  async updateProfile(userId, data) {
    const allowed = ['name', 'email', 'phone', 'avatar', 'department', 'designation', 'semester', 'section'];
    const updates = {};
    for (const key of allowed) {
      if (data[key] !== undefined) updates[key] = data[key];
    }
    const user = await userRepository.updateById(userId, updates);
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  },

  async changePassword(userId, currentPassword, newPassword) {
    const user = await userRepository.findByEmail(
      (await userRepository.findById(userId)).email
    );
    if (!user) throw new ApiError(404, 'User not found');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw new ApiError(400, 'Current password is incorrect');

    user.password = newPassword;
    await user.save();
    return { message: 'Password updated successfully' };
  },

  async getStudents(filter = {}) {
    return userRepository.findStudents(filter);
  },

  async getStudentById(id) {
    const student = await userRepository.findById(id);
    if (!student || student.role !== 'student') {
      throw new ApiError(404, 'Student not found');
    }
    return student;
  },

  async getFaculty(department) {
    const filter = department ? { department } : {};
    const facultyList = await userRepository.findFaculty(filter);
    
    // Attach approved access summary for each faculty
    const enriched = await Promise.all(
      facultyList.map(async (f) => {
        const approvedAccess = await FacultyAccess.find({
          faculty: f._id,
          status: 'approved',
        });
        const pendingAccess = await FacultyAccess.find({
          faculty: f._id,
          status: 'pending',
        });
        return {
          ...f.toObject(),
          approvedAccess,
          pendingCount: pendingAccess.length,
        };
      })
    );
    return enriched;
  },

  async createStudent(data) {
    if (!data.name || !data.email || !data.password || !data.rollNo || !data.department || !data.semester || !data.section) {
      throw new ApiError(400, 'All student fields (name, email, password, rollNo, department, semester, section) are required');
    }
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw new ApiError(400, 'Email already exists');
    const existingRoll = await userRepository.findByRollNo(data.rollNo);
    if (existingRoll) throw new ApiError(400, 'Roll number already exists');

    return userRepository.create({ ...data, role: 'student' });
  },

  async updateStudent(id, data) {
    const student = await userRepository.findById(id);
    if (!student || student.role !== 'student') throw new ApiError(404, 'Student not found');
    return userRepository.updateById(id, data);
  },

  async deleteStudent(id) {
    const student = await userRepository.findById(id);
    if (!student || student.role !== 'student') throw new ApiError(404, 'Student not found');
    return userRepository.deleteById(id);
  },
};
