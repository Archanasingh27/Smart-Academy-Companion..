import { notificationRepository } from '../repositories/notificationRepository.js';
import { ApiError } from '../utils/ApiError.js';

export const notificationService = {
  async getUserNotifications(userId) {
    return notificationRepository.find({ user: userId });
  },

  async markAllRead(userId) {
    return notificationRepository.updateMany({ user: userId, read: false }, { read: true });
  },

  async markRead(notifId) {
    const notif = await notificationRepository.updateById(notifId, { read: true });
    if (!notif) throw new ApiError(404, 'Notification not found');
    return notif;
  },

  async delete(notifId) {
    const notif = await notificationRepository.deleteById(notifId);
    if (!notif) throw new ApiError(404, 'Notification not found');
    return notif;
  },

  async create(userId, type, title, message) {
    return notificationRepository.create({ user: userId, type, title, message });
  },
};
