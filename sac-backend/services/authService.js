import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/userRepository.js';
import { ApiError } from '../utils/ApiError.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

export const authService = {
  async register(data) {
    const existing = await userRepository.findByEmail(data.email);
    if (existing) throw new ApiError(400, 'Email already in use');

    if (data.role === 'student' && data.rollNo) {
      const dup = await userRepository.findByRollNo(data.rollNo);
      if (dup) throw new ApiError(400, 'Roll number already exists');
    }
    if (data.role === 'faculty' && data.empId) {
      const dup = await userRepository.findByEmpId(data.empId);
      if (dup) throw new ApiError(400, 'Employee ID already exists');
    }

    const user = await userRepository.create(data);
    const token = signToken(user._id);
    const { password, ...userData } = user.toObject();
    return { token, user: userData };
  },

  async login(email, password) {
    const user = await userRepository.findByEmail(email);
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Invalid email or password');
    }
    const token = signToken(user._id);
    const { password: _, ...userData } = user.toObject();
    return { token, user: userData };
  },
};
