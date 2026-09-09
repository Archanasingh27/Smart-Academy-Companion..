import { body } from 'express-validator';

export const createEventRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('time').trim().notEmpty().withMessage('Time is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('type')
    .isIn(['hackathon', 'guest_lecture', 'workshop', 'cultural', 'placement'])
    .withMessage('Invalid event type'),
  body('organizer').trim().notEmpty().withMessage('Organizer is required'),
];
