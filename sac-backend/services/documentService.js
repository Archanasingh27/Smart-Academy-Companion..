import Document from '../models/Document.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';

export const documentService = {
  async getStudentDocuments(studentId) {
    return Document.find({ student: studentId }).sort({ createdAt: -1 });
  },

  async getFacultyDocuments(facultyId, status, department) {
    const filter = {
      $or: [
        { faculty: facultyId },
        { faculty: { $exists: false } },
        { faculty: null },
      ],
    };
    if (department) filter.department = department;
    if (status && status !== 'all') filter.status = status;
    return Document.find(filter)
      .populate('student', 'name rollNo email semester section')
      .populate('faculty', 'name designation')
      .sort({ createdAt: -1 });
  },

  async getDepartmentDocuments(department, status) {
    const filter = {};
    if (department) filter.department = department;
    if (status && status !== 'all') filter.status = status;
    return Document.find(filter)
      .populate('student', 'name rollNo email semester section')
      .populate('faculty', 'name designation')
      .sort({ createdAt: -1 });
  },

  async upload(student, file, type, name, facultyId, subject) {
    let targetFaculty = null;
    if (facultyId) {
      targetFaculty = await User.findById(facultyId);
    }

    const doc = await Document.create({
      student: student._id,
      studentName: student.name,
      rollNo: student.rollNo,
      department: student.department,
      semester: student.semester,
      section: student.section,
      name,
      type: type || 'Certificate',
      faculty: targetFaculty ? targetFaculty._id : null,
      facultyName: targetFaculty ? targetFaculty.name : 'Department Faculty',
      subject: subject || '',
      fileUrl: file ? `/uploads/documents/${file.filename}` : '',
      size: file ? `${(file.size / 1024).toFixed(1)} KB` : '1.0 MB',
      status: 'pending',
    });

    // Notify target faculty
    if (targetFaculty) {
      await Notification.create({
        user: targetFaculty._id,
        type: 'info',
        title: 'New Certificate Audit Submission',
        message: `${student.name} (${student.rollNo}) submitted certificate "${name}" to you for verification.`,
      });
    }

    return doc;
  },

  async delete(docId, user) {
    const doc = await Document.findById(docId);
    if (!doc) throw new ApiError(404, 'Document not found');
    if (user.role !== 'admin' && doc.student.toString() !== user._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }
    return Document.findByIdAndDelete(docId);
  },

  async verify(docId, user, { status, feedback }) {
    const doc = await Document.findById(docId);
    if (!doc) throw new ApiError(404, 'Document not found');

    doc.status = status;
    doc.verifiedBy = user._id;
    doc.verifiedByName = user.name;
    doc.verifiedAt = new Date();
    if (feedback !== undefined) doc.feedback = feedback;
    await doc.save();

    // Create notification for student
    await Notification.create({
      user: doc.student,
      type: status === 'verified' ? 'success' : 'warning',
      title: `Certificate ${status === 'verified' ? 'Verified' : 'Rejected'}`,
      message: `Your certificate "${doc.name}" was ${status} by ${user.name}.${feedback ? ` Remarks: ${feedback}` : ''}`,
    });

    return doc;
  },
};
