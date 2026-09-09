import Marks from '../models/Marks.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

export const marksService = {
  async getStudentMarks(studentId) {
    const marks = await Marks.find({ student: studentId }).sort({ subject: 1 });

    // Analytics: Calculate estimated SGPA/percentage
    let totalScored = 0;
    let maxTotal = 0;
    const subjectStats = marks.map((m) => {
      const totalMax = 150; // 50 * 3
      const scored = (m.internal1 || 0) + (m.internal2 || 0) + (m.internal3 || 0);
      const percentage = Number(((scored / totalMax) * 100).toFixed(1));
      totalScored += scored;
      maxTotal += totalMax;
      return {
        ...m.toObject(),
        percentage,
        grade: percentage >= 85 ? 'O' : percentage >= 75 ? 'A+' : percentage >= 65 ? 'A' : percentage >= 55 ? 'B+' : percentage >= 45 ? 'B' : 'RA',
      };
    });

    const overallPercentage = maxTotal > 0 ? Number(((totalScored / maxTotal) * 100).toFixed(1)) : 0;
    const estimatedCgpa = Number(((overallPercentage / 9.5)).toFixed(2));

    return {
      marks: subjectStats,
      overallPercentage,
      estimatedCgpa: Math.min(10, estimatedCgpa),
      academicStanding: overallPercentage >= 75 ? 'Excellent' : overallPercentage >= 60 ? 'Good' : 'Needs Attention',
    };
  },

  async getBySubject(subject, section, department) {
    const query = { subject };
    if (section) query.section = section;
    if (department) query.department = department;
    return Marks.find(query).sort({ rollNo: 1 });
  },

  async upsertMarks({ department, semester, section, subject, entries, testField }) {
    if (!department || !semester || !section || !subject || !entries || !Array.isArray(entries)) {
      throw new ApiError(400, 'Department, semester, section, subject, and entries are required');
    }

    const results = [];
    for (const entry of entries) {
      let student = null;
      if (entry.studentId) {
        student = await User.findById(entry.studentId);
      } else if (entry.rollNo) {
        student = await User.findOne({ rollNo: entry.rollNo });
      }
      if (!student) continue;

      const existing = await Marks.findOne({ student: student._id, subject });
      const updateData = {
        student: student._id,
        studentName: student.name,
        rollNo: student.rollNo,
        department,
        semester: Number(semester),
        section,
        subject,
      };

      if (testField) {
        updateData[testField] = Number(entry.marks || 0);
      } else {
        if (entry.internal1 !== undefined) updateData.internal1 = Number(entry.internal1);
        if (entry.internal2 !== undefined) updateData.internal2 = Number(entry.internal2);
        if (entry.internal3 !== undefined) updateData.internal3 = Number(entry.internal3);
        if (entry.assignmentMarks !== undefined) updateData.assignmentMarks = Number(entry.assignmentMarks);
        if (entry.labMarks !== undefined) updateData.labMarks = Number(entry.labMarks);
      }

      const total =
        (updateData.internal1 !== undefined ? updateData.internal1 : (existing?.internal1 || 0)) +
        (updateData.internal2 !== undefined ? updateData.internal2 : (existing?.internal2 || 0)) +
        (updateData.internal3 !== undefined ? updateData.internal3 : (existing?.internal3 || 0)) +
        (updateData.assignmentMarks !== undefined ? updateData.assignmentMarks : (existing?.assignmentMarks || 0)) +
        (updateData.labMarks !== undefined ? updateData.labMarks : (existing?.labMarks || 0));

      updateData.total = total;

      const saved = await Marks.findOneAndUpdate(
        { student: student._id, subject },
        { $set: updateData },
        { upsert: true, new: true }
      );
      results.push(saved);

      // Create notification
      await Notification.create({
        user: student._id,
        type: 'info',
        title: 'Marks Updated',
        message: `Marks for ${subject} have been updated. Total score: ${total}.`,
      });
    }

    return results;
  },
};
