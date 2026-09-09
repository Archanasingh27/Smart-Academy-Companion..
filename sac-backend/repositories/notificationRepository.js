import Notification from '../models/Notification.js';

export const notificationRepository = {
  find: (filter) => Notification.find(filter).sort({ createdAt: -1 }),
  findById: (id) => Notification.findById(id),
  create: (data) => Notification.create(data),
  updateById: (id, data) => Notification.findByIdAndUpdate(id, data, { new: true }),
  updateMany: (filter, data) => Notification.updateMany(filter, data),
  deleteById: (id) => Notification.findByIdAndDelete(id),
};
