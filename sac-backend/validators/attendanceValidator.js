import { body } from 'express-validator';

export const markAttendanceRules = [
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('entries').isArray({ min: 1 }).withMessage('Entries array is required'),
  body('entries.*.rollNo').trim().notEmpty().withMessage('Roll number is required'),
  body('entries.*.status').isIn(['present', 'absent']).withMessage('Status must be present or absent'),
];
