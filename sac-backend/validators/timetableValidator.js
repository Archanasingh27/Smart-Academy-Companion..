import { body } from 'express-validator';

export const addPeriodRules = [
  body('day')
    .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])
    .withMessage('Invalid day'),
  body('period.time').trim().notEmpty().withMessage('Time is required'),
  body('period.subject').trim().notEmpty().withMessage('Subject is required'),
];
