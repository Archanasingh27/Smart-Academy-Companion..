import { chatService } from '../services/chatService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const chatController = {
  sendMessage: asyncHandler(async (req, res) => {
    const { message } = req.body;
    const response = await chatService.getResponse(message, req.user._id);
    res.json({ success: true, data: { response } });
  }),
};
