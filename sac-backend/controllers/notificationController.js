import { notificationService } from '../services/notificationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const notificationController = {
  list: asyncHandler(async (req, res) => {
    const notifications = await notificationService.getUserNotifications(req.user._id);
    res.json({ success: true, data: notifications });
  }),

  markAllRead: asyncHandler(async (req, res) => {
    await notificationService.markAllRead(req.user._id);
    res.json({ success: true, message: 'All notifications marked as read' });
  }),

  markRead: asyncHandler(async (req, res) => {
    const notif = await notificationService.markRead(req.params.id);
    res.json({ success: true, data: notif });
  }),

  delete: asyncHandler(async (req, res) => {
    await notificationService.delete(req.params.id);
    res.json({ success: true, message: 'Notification deleted' });
  }),
};
