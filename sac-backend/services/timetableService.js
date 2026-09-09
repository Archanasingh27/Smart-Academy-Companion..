import mongoose from 'mongoose';
import Timetable from '../models/Timetable.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

const DAYS_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const timetableService = {
  async getStudentTimetable(department, semester, section) {
    const records = await Timetable.find({
      department: department || 'Computer Science and Engineering',
      semester: Number(semester) || 5,
      section: section || 'A',
    });

    // Sort days in correct weekday order
    return records.sort((a, b) => DAYS_ORDER.indexOf(a.day) - DAYS_ORDER.indexOf(b.day));
  },

  async getFacultyTimetable(facultyId) {
    const list = await Timetable.aggregate([
      { $unwind: '$periods' },
      { $match: { 'periods.faculty': new mongoose.Types.ObjectId(facultyId) } },
      {
        $group: {
          _id: '$day',
          periods: {
            $push: {
              time: '$periods.time',
              subject: '$periods.subject',
              room: '$periods.room',
              facultyName: '$periods.facultyName',
              section: '$section',
              department: '$department',
              semester: '$semester',
              periodId: '$periods._id',
            },
          },
        },
      },
      { $project: { day: '$_id', periods: 1, _id: 0 } },
    ]);

    return list.sort((a, b) => DAYS_ORDER.indexOf(a.day) - DAYS_ORDER.indexOf(b.day));
  },

  async getDepartmentTimetable(department, semester, section) {
    const query = { department };
    if (semester) query.semester = Number(semester);
    if (section) query.section = section;

    const records = await Timetable.find(query);
    return records.sort((a, b) => DAYS_ORDER.indexOf(a.day) - DAYS_ORDER.indexOf(b.day));
  },

  async saveDaySchedule({ day, department, semester, section, periods }) {
    if (!day || !department || !semester || !section || !periods) {
      throw new ApiError(400, 'Day, department, semester, section, and periods are required');
    }

    // Attach faculty names if faculty IDs provided
    const enrichedPeriods = await Promise.all(
      periods.map(async (p) => {
        let facultyName = p.facultyName || '';
        if (p.faculty && (!facultyName || facultyName === '')) {
          const fac = await User.findById(p.faculty);
          if (fac) facultyName = fac.name;
        }
        return {
          time: p.time,
          subject: p.subject,
          room: p.room || '',
          faculty: p.faculty || null,
          facultyName,
          section: p.section || section,
        };
      })
    );

    const timetable = await Timetable.findOneAndUpdate(
      { day, department, semester: Number(semester), section },
      {
        $set: {
          day,
          department,
          semester: Number(semester),
          section,
          periods: enrichedPeriods,
        },
      },
      { upsert: true, new: true }
    );

    return timetable;
  },

  async addPeriod(day, periodData, department, semester, section) {
    let timetable = await Timetable.findOne({ day, department, semester: Number(semester), section });
    if (!timetable) {
      timetable = await Timetable.create({
        day,
        department,
        semester: Number(semester),
        section,
        periods: [periodData],
      });
    } else {
      timetable.periods.push(periodData);
      await timetable.save();
    }
    return timetable;
  },

  async updatePeriod(timetableId, periodIndex, periodData) {
    const timetable = await Timetable.findById(timetableId);
    if (!timetable) throw new ApiError(404, 'Timetable not found');
    if (!timetable.periods[periodIndex]) throw new ApiError(404, 'Period not found');

    Object.assign(timetable.periods[periodIndex], periodData);
    return timetable.save();
  },

  async removePeriod(timetableId, periodIndex) {
    const timetable = await Timetable.findById(timetableId);
    if (!timetable) throw new ApiError(404, 'Timetable not found');

    timetable.periods.splice(periodIndex, 1);
    return timetable.save();
  },
};
