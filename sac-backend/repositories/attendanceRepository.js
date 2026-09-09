import Attendance from '../models/Attendance.js';

export const attendanceRepository = {
  find: (filter) => Attendance.find(filter).sort({ date: -1 }),
  bulkWrite: (operations) => Attendance.bulkWrite(operations),
  aggregate: (pipeline) => Attendance.aggregate(pipeline),
};
