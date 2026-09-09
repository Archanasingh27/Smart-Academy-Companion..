import Doubt from '../models/Doubt.js';
import Notification from '../models/Notification.js';
import FacultyAccess from '../models/FacultyAccess.js';
import { ApiError } from '../utils/ApiError.js';

export const doubtService = {
  async getStudentDoubts(studentId) {
    return Doubt.find({ student: studentId }).sort({ createdAt: -1 });
  },

  async getFacultyDoubts(user) {
    if (user.role === 'admin') {
      return Doubt.find({ department: user.department }).sort({ createdAt: -1 });
    }

    // Get subjects faculty is approved for
    const approved = await FacultyAccess.find({ faculty: user._id, status: 'approved' });
    const approvedSubjects = [...new Set(approved.map((a) => a.subject))];
    
    // Combine with faculty's default subjects if any
    const allSubjects = [...new Set([...approvedSubjects, ...(user.subjects || [])])];

    const filter = allSubjects.length > 0 ? { subject: { $in: allSubjects } } : {};
    return Doubt.find(filter).sort({ createdAt: -1 });
  },

  async create(user, data) {
    const doubt = await Doubt.create({
      ...data,
      student: user._id,
      studentName: user.name,
      rollNo: user.rollNo || '',
      department: user.department || data.department,
      semester: user.semester || data.semester,
      section: user.section || data.section,
    });
    return doubt;
  },

  async reply(doubtId, faculty, replyText) {
    const doubt = await Doubt.findById(doubtId);
    if (!doubt) throw new ApiError(404, 'Doubt not found');

    doubt.status = 'answered';
    doubt.reply = replyText;
    doubt.faculty = faculty._id;
    doubt.facultyName = faculty.name;
    doubt.repliedAt = new Date();
    await doubt.save();

    // Create notification for student
    await Notification.create({
      user: doubt.student,
      type: 'info',
      title: 'Doubt Answered',
      message: `${faculty.name} answered your doubt on "${doubt.subject}": "${replyText.substring(0, 80)}..."`,
    });

    return doubt;
  },
};
