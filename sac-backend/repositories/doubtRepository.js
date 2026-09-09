import Doubt from '../models/Doubt.js';

export const doubtRepository = {
  find: (filter) => Doubt.find(filter).sort({ date: -1 }),
  findById: (id) => Doubt.findById(id),
  create: (data) => Doubt.create(data),
  updateById: (id, data) => Doubt.findByIdAndUpdate(id, data, { new: true }),
};
