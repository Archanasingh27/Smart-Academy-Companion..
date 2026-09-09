import Assignment from '../models/Assignment.js';

export const assignmentRepository = {
  find: (filter) => Assignment.find(filter).sort({ postedDate: -1 }),
  findById: (id) => Assignment.findById(id),
  create: (data) => Assignment.create(data),
  updateById: (id, data) => Assignment.findByIdAndUpdate(id, data, { new: true }),
  deleteById: (id) => Assignment.findByIdAndDelete(id),
};
