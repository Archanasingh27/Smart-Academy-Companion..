import { doubtService } from '../services/doubtService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const doubtController = {
  list: asyncHandler(async (req, res) => {
    let doubts;
    if (req.user.role === 'student') {
      doubts = await doubtService.getStudentDoubts(req.user._id);
    } else {
      doubts = await doubtService.getFacultyDoubts(req.user);
    }
    res.json({ success: true, count: doubts.length, data: doubts });
  }),

  create: asyncHandler(async (req, res) => {
    const doubt = await doubtService.create(req.user, req.body);
    res.status(201).json({ success: true, message: 'Doubt submitted successfully', data: doubt });
  }),

  reply: asyncHandler(async (req, res) => {
    const doubt = await doubtService.reply(req.params.id, req.user, req.body.reply);
    res.json({ success: true, message: 'Reply submitted successfully', data: doubt });
  }),
};
