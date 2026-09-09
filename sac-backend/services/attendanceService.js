import mongoose from 'mongoose';
import Attendance from '../models/Attendance.js';
import User from '../models/User.js';

export const attendanceService = {
  async getStudentSummary(studentId) {
    const records = await Attendance.aggregate([
      { $match: { student: new mongoose.Types.ObjectId(studentId) } },
      {
        $group: {
          _id: '$subject',
          total: { $sum: 1 },
          attended: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        },
      },
      {
        $project: {
          subject: '$_id',
          total: 1,
          attended: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 1],
          },
          _id: 0,
        },
      },
    ]);

    // Calculate overall stats
    const totalClasses = records.reduce((acc, r) => acc + r.total, 0);
    const totalAttended = records.reduce((acc, r) => acc + r.attended, 0);
    const overallPercentage = totalClasses > 0 ? Number(((totalAttended / totalClasses) * 100).toFixed(1)) : 0;
    const isAtRisk = overallPercentage < 75 && totalClasses > 0;

    return {
      records,
      totalClasses,
      totalAttended,
      overallPercentage,
      isAtRisk,
      classesNeededFor75: isAtRisk ? Math.ceil((0.75 * totalClasses - totalAttended) / 0.25) : 0,
    };
  },

  async getSubjectSectionSummary(subject, section, department) {
    const match = { subject };
    if (section) match.section = section;
    if (department) match.department = department;

    const records = await Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$student',
          rollNo: { $first: '$rollNo' },
          studentName: { $first: '$studentName' },
          total: { $sum: 1 },
          attended: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
        },
      },
      {
        $project: {
          studentId: '$_id',
          rollNo: 1,
          studentName: 1,
          total: 1,
          attended: 1,
          percentage: {
            $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 1],
          },
          _id: 0,
        },
      },
    ]);

    return records;
  },

  async getBySubjectAndDate(subject, date, section, department) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const query = {
      subject,
      date: { $gte: startOfDay, $lte: endOfDay },
    };
    if (section) query.section = section;
    if (department) query.department = department;

    return Attendance.find(query);
  },

  async markAttendance({ department, semester, section, subject, date, entries, markedBy }) {
    const operations = [];
    const dateObj = new Date(date);

    for (const entry of entries) {
      let student = null;
      if (entry.studentId) {
        student = await User.findById(entry.studentId);
      } else if (entry.rollNo) {
        student = await User.findOne({ rollNo: entry.rollNo });
      }
      if (!student) continue;

      operations.push({
        updateOne: {
          filter: { student: student._id, subject, date: dateObj },
          update: {
            $set: {
              student: student._id,
              studentName: student.name,
              rollNo: student.rollNo,
              department: department || student.department,
              semester: Number(semester) || student.semester,
              section: section || student.section,
              subject,
              date: dateObj,
              status: entry.status,
              markedBy,
            },
          },
          upsert: true,
        },
      });
    }

    if (operations.length > 0) {
      return Attendance.bulkWrite(operations);
    }
    return { modifiedCount: 0 };
  },

  async getStudentAttendance(studentId) {
    return this.getStudentSummary(studentId);
  },
};
