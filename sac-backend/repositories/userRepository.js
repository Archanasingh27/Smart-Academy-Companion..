import User from '../models/User.js';

export const userRepository = {
  findByEmail: (email) => User.findOne({ email }).select('+password'),
  findById: (id) => User.findById(id),
  create: (data) => User.create(data),
  findByRollNo: (rollNo) => User.findOne({ rollNo }),
  findByEmpId: (empId) => User.findOne({ empId }),
  findStudents: (filter = {}) => User.find({ role: 'student', ...filter }).sort({ rollNo: 1, name: 1 }),
  findFaculty: (filter = {}) => User.find({ role: 'faculty', ...filter }).sort({ name: 1 }),
  updateById: (id, data) => User.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  deleteById: (id) => User.findByIdAndDelete(id),
};
