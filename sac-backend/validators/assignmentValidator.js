import { body } from 'express-validator';

export const createAssignmentRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('type').isIn(['assignment', 'notes', 'quiz']).withMessage('Invalid type'),
];
