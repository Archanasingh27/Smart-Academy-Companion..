import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import FacultyAccess from '../models/FacultyAccess.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) throw new ApiError(401, 'Not authenticated');

  const JWT_SECRET = process.env.JWT_SECRET || 'sac_default_jwt_secret_key_change_in_prod';
  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired token');
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'User no longer exists');

  req.user = user;
  next();
});

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, `Access denied: requires one of [${roles.join(', ')}] role`);
    }
    next();
  };
};

export const requireDepartmentAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    throw new ApiError(403, 'Access denied: requires Department Admin role');
  }

  // If a department is passed in query/body/params, ensure the admin belongs to it
  const targetDept = req.params.department || req.query.department || req.body.department;
  if (targetDept && req.user.department && req.user.department.toLowerCase() !== targetDept.toLowerCase()) {
    throw new ApiError(403, `Access denied: You can only manage the ${req.user.department} department`);
  }

  next();
};

export const verifyFacultyAccess = asyncHandler(async (req, res, next) => {
  // Admins always have access
  if (req.user.role === 'admin') return next();

  if (req.user.role !== 'faculty') {
    throw new ApiError(403, 'Access denied: only faculty or admin can perform this action');
  }

  const department = req.body.department || req.query.department || req.params.department;
  const section = req.body.section || req.query.section || req.params.section;
  const subject = req.body.subject || req.query.subject || req.params.subject;
  const semester = req.body.semester || req.query.semester || req.params.semester;

  if (department && section && subject) {
    const query = {
      faculty: req.user._id,
      department,
      section,
      subject,
      status: 'approved',
    };
    if (semester) query.semester = Number(semester);

    const approved = await FacultyAccess.findOne(query);
    if (!approved) {
      throw new ApiError(403, `Access denied: You do not have approved access for ${department} Section ${section} - ${subject}`);
    }
  }

  next();
});
