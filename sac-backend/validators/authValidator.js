import { body } from 'express-validator';

export const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['student', 'faculty', 'admin']).withMessage('Role must be student, faculty, or admin'),
  body('department').notEmpty().withMessage('Department is required'),
  body('rollNo')
    .if(body('role').equals('student'))
    .notEmpty()
    .withMessage('Roll number required for students'),
  body('empId')
    .if(body('role').equals('faculty'))
    .notEmpty()
    .withMessage('Employee ID required for faculty'),
];

export const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];
