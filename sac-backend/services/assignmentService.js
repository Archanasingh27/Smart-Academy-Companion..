import Assignment from '../models/Assignment.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

export const assignmentService = {
  async list(user, query = {}) {
    const filter = {};
    if (query.type) filter.type = query.type;
    if (query.subject) filter.subject = query.subject;
    if (query.semester) filter.semester = Number(query.semester);
    if (query.section) filter.section = query.section;

    if (user.role === 'admin') {
      if (user.department) filter.department = user.department;
    } else if (user.role === 'faculty') {
      if (query.all !== 'true') {
        filter.faculty = user._id;
      } else if (user.department) {
        filter.department = user.department;
      }
    } else if (user.role === 'student') {
      filter.department = user.department;
      if (user.semester) filter.semester = user.semester;
      if (user.section) filter.section = user.section;
    }

    return Assignment.find(filter).sort({ postedDate: -1, createdAt: -1 });
  },

  async getById(id) {
    const assignment = await Assignment.findById(id).populate('submissions.student', 'name rollNo email avatar');
    if (!assignment) throw new ApiError(404, 'Assignment not found');
    return assignment;
  },

  async create(data, user) {
    const assignment = await Assignment.create({
      ...data,
      department: data.department || user.department,
      semester: Number(data.semester),
      faculty: user._id,
      facultyName: user.name,
    });

    // Notify students in the target department & section
    const students = await User.find({
      role: 'student',
      department: assignment.department,
      semester: assignment.semester,
      section: assignment.section,
    });

    for (const student of students) {
      await Notification.create({
        user: student._id,
        type: 'assignment',
        title: `New ${assignment.type === 'notes' ? 'Notes' : 'Assignment'}: ${assignment.title}`,
        message: `${assignment.facultyName} posted ${assignment.type} for ${assignment.subject} (Sec ${assignment.section}).`,
      });
    }

    return assignment;
  },

  async update(id, data, user) {
    const assignment = await Assignment.findById(id);
    if (!assignment) throw new ApiError(404, 'Assignment not found');
    if (user.role !== 'admin' && assignment.faculty.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Not authorized to update this assignment');
    }
    return Assignment.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  },

  async delete(id, user) {
    const assignment = await Assignment.findById(id);
    if (!assignment) throw new ApiError(404, 'Assignment not found');
    if (user.role !== 'admin' && assignment.faculty.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Not authorized to delete this assignment');
    }
    return Assignment.findByIdAndDelete(id);
  },

  async submit(assignmentId, student, { fileUrl, textSubmission }) {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) throw new ApiError(404, 'Assignment not found');

    const existingIdx = assignment.submissions.findIndex(
      (s) => s.student.toString() === student._id.toString()
    );

    if (existingIdx >= 0) {
      assignment.submissions[existingIdx].status = 'submitted';
      assignment.submissions[existingIdx].submittedAt = new Date();
      if (fileUrl) assignment.submissions[existingIdx].fileUrl = fileUrl;
      if (textSubmission) assignment.submissions[existingIdx].textSubmission = textSubmission;
    } else {
      assignment.submissions.push({
        student: student._id,
        studentName: student.name,
        rollNo: student.rollNo,
        status: 'submitted',
        submittedAt: new Date(),
        fileUrl: fileUrl || '',
        textSubmission: textSubmission || '',
      });
    }

    await assignment.save();

    // Notify faculty of submission
    await Notification.create({
      user: assignment.faculty,
      type: 'info',
      title: 'New Assignment Submission',
      message: `${student.name} (${student.rollNo}) submitted for "${assignment.title}".`,
    });

    return assignment;
  },

  async grade(assignmentId, studentId, { grade, feedback }) {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) throw new ApiError(404, 'Assignment not found');
    const sub = assignment.submissions.find((s) => s.student.toString() === studentId);
    if (!sub) throw new ApiError(404, 'Submission not found');

    sub.status = 'graded';
    sub.grade = grade;
    if (feedback !== undefined) sub.feedback = feedback;
    await assignment.save();

    // Notify student of grading
    await Notification.create({
      user: studentId,
      type: 'success',
      title: 'Assignment Graded',
      message: `Your submission for "${assignment.title}" has been graded: ${grade}.${feedback ? ` Feedback: ${feedback}` : ''}`,
    });

    return assignment;
  },
};
