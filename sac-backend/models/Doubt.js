import mongoose from 'mongoose';

const doubtSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    rollNo: { type: String, required: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    section: { type: String, required: true },
    subject: { type: String, required: true },
    question: { type: String, required: true },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'answered'], default: 'pending' },
    reply: { type: String, default: null },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    facultyName: { type: String, default: null },
    repliedAt: { type: Date },
  },
  { timestamps: true }
);

doubtSchema.index({ department: 1, subject: 1, status: 1 });

export default mongoose.model('Doubt', doubtSchema);
