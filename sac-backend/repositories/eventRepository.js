import Event from '../models/Event.js';

export const eventRepository = {
  find: (filter = {}) => Event.find(filter).sort({ date: 1 }),
  findById: (id) => Event.findById(id),
  create: (data) => Event.create(data),
  updateById: (id, data) => Event.findByIdAndUpdate(id, data, { new: true }),
  deleteById: (id) => Event.findByIdAndDelete(id),
};
