import Marks from '../models/Marks.js';

export const marksRepository = {
  findByStudent: (studentId) => Marks.find({ student: studentId }),
  findBySubject: (subject) => Marks.find({ subject }).populate('student', 'name rollNo'),
  findOne: (filter) => Marks.findOne(filter),
  upsert: (filter, data) =>
    Marks.findOneAndUpdate(filter, data, { new: true, upsert: true, runValidators: true }),
  findByStudentAndSubject: (studentId, subject) =>
    Marks.findOne({ student: studentId, subject }),
};
