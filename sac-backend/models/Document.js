import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, default: '' },
    rollNo: { type: String, default: '' },
    department: { type: String, required: true },
    semester: { type: Number },
    section: { type: String },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['Certificate', 'Course Certificate', 'Extra-curricular', 'Project Report', 'Internship', 'Other'],
      required: true,
    },
    uploadDate: { type: Date, default: Date.now },
    size: { type: String, default: '' },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    facultyName: { type: String, default: '' },
    subject: { type: String, default: '' },
    status: { type: String, enum: ['verified', 'pending', 'rejected'], default: 'pending' },
    fileUrl: { type: String, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedByName: { type: String, default: '' },
    verifiedAt: { type: Date },
    feedback: { type: String, default: '' },
  },
  { timestamps: true }
);

documentSchema.index({ department: 1, status: 1 });

export default mongoose.model('Document', documentSchema);
