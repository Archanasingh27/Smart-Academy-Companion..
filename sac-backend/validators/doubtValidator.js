import { body } from 'express-validator';

export const createDoubtRules = [
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('question').trim().notEmpty().withMessage('Question is required'),
];

export const replyDoubtRules = [
  body('reply').trim().notEmpty().withMessage('Reply is required'),
];
