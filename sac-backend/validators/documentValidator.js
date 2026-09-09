import { body } from 'express-validator';

export const uploadDocumentRules = [
  body('name').trim().notEmpty().withMessage('Document name is required'),
  body('type')
    .isIn(['Certificate', 'Course Certificate', 'Extra-curricular', 'Project Report', 'Other'])
    .withMessage('Invalid document type'),
];
