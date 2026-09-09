import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, default: '' },
    rollNo: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'submitted', 'graded'], default: 'submitted' },
    grade: { type: String, default: '' },
    feedback: { type: String, default: '' },
    submittedAt: { type: Date, default: Date.now },
    fileUrl: { type: String, default: '' },
    textSubmission: { type: String, default: '' },
  },
  { _id: true }
);

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    semester: { type: Number, required: true },
    section: { type: String, required: true, trim: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    facultyName: { type: String, required: true },
    dueDate: { type: Date },
    postedDate: { type: Date, default: Date.now },
    description: { type: String, default: '' },
    type: { type: String, enum: ['assignment', 'notes', 'quiz'], default: 'assignment' },
    fileSize: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    submissions: [submissionSchema],
  },
  { timestamps: true }
);

assignmentSchema.index({ department: 1, semester: 1, section: 1, subject: 1 });

export default mongoose.model('Assignment', assignmentSchema);
