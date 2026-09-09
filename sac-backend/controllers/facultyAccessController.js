import FacultyAccess from '../models/FacultyAccess.js';
import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const facultyAccessController = {
  // Faculty requests access to a department + semester + section + subject
  requestAccess: asyncHandler(async (req, res) => {
    const { department, semester, section, subject } = req.body;
    if (!department || !semester || !section || !subject) {
      throw new ApiError(400, 'Department, semester, section, and subject are required');
    }

    // Check if already requested or approved
    const existing = await FacultyAccess.findOne({
      faculty: req.user._id,
      department,
      semester: Number(semester),
      section,
      subject,
    });

    if (existing) {
      if (existing.status === 'approved') {
        throw new ApiError(400, 'You already have approved access for this section and subject');
      }
      if (existing.status === 'pending') {
        throw new ApiError(400, 'You already have a pending request for this section and subject');
      }
      // If rejected, allow re-requesting by updating status to pending
      existing.status = 'pending';
      existing.requestedAt = new Date();
      existing.remarks = '';
      await existing.save();
      return res.json({ success: true, message: 'Access request re-submitted', data: { access: existing } });
    }

    const access = await FacultyAccess.create({
      faculty: req.user._id,
      facultyName: req.user.name,
      facultyEmail: req.user.email,
      department,
      semester: Number(semester),
      section,
      subject,
      status: 'pending',
    });

    res.status(201).json({ success: true, message: 'Access request submitted successfully', data: { access } });
  }),

  // Faculty views their own requests and approvals
  getMyAccess: asyncHandler(async (req, res) => {
    const accessList = await FacultyAccess.find({ faculty: req.user._id }).sort({ createdAt: -1 });
    const approvedScopes = accessList.filter((a) => a.status === 'approved');
    res.json({
      success: true,
      data: {
        accessList,
        approvedScopes,
      },
    });
  }),

  // Admin views requests for their department
  getDepartmentRequests: asyncHandler(async (req, res) => {
    const department = req.user.department;
    const filter = department ? { department } : {};
    if (req.query.status) filter.status = req.query.status;

    const requests = await FacultyAccess.find(filter)
      .populate('faculty', 'name email designation empId phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: requests.length, data: { requests } });
  }),

  // Admin reviews (approves or rejects) a request
  reviewRequest: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, remarks } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      throw new ApiError(400, 'Status must be either approved or rejected');
    }

    const access = await FacultyAccess.findById(id);
    if (!access) throw new ApiError(404, 'Access request not found');

    // Admin can only review requests for their department
    if (req.user.department && req.user.department.toLowerCase() !== access.department.toLowerCase()) {
      throw new ApiError(403, `Access denied: You can only review requests for ${req.user.department}`);
    }

    access.status = status;
    access.reviewedAt = new Date();
    access.reviewedBy = req.user._id;
    access.remarks = remarks || '';
    await access.save();

    // Create a notification for the faculty member
    await Notification.create({
      user: access.faculty,
      type: status === 'approved' ? 'success' : 'warning',
      title: `Faculty Access ${status.toUpperCase()}`,
      message: `Your request for ${access.department} (Sem ${access.semester}, Sec ${access.section} - ${access.subject}) has been ${status}.${remarks ? ` Note: ${remarks}` : ''}`,
    });

    res.json({ success: true, message: `Request has been ${status}`, data: { access } });
  }),

  // Delete a request
  deleteRequest: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const access = await FacultyAccess.findById(id);
    if (!access) throw new ApiError(404, 'Request not found');

    if (req.user.role === 'faculty' && access.faculty.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You can only delete your own requests');
    }

    await access.deleteOne();
    res.json({ success: true, message: 'Request deleted successfully' });
  }),
};
