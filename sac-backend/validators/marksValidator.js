import { body } from 'express-validator';

export const upsertMarksRules = [
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('testNumber').isInt({ min: 1, max: 3 }).withMessage('Test number must be 1, 2, or 3'),
  body('entries').isArray({ min: 1 }).withMessage('Entries array is required'),
  body('entries.*.rollNo').trim().notEmpty().withMessage('Roll number is required'),
  body('entries.*.marks').isInt({ min: 0, max: 50 }).withMessage('Marks must be between 0 and 50'),
];
