import Timetable from '../models/Timetable.js';

export const timetableRepository = {
  find: (filter) => Timetable.find(filter).sort({ day: 1 }),
  findOne: (filter) => Timetable.findOne(filter),
  findById: (id) => Timetable.findById(id),
  create: (data) => Timetable.create(data),
  updateById: (id, data) => Timetable.findByIdAndUpdate(id, data, { new: true }),
  aggregate: (pipeline) => Timetable.aggregate(pipeline),
};
