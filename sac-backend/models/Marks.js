import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    rollNo: { type: String, required: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    section: { type: String, required: true },
    subject: { type: String, required: true },
    internal1: { type: Number, default: 0, min: 0, max: 50 },
    internal2: { type: Number, default: 0, min: 0, max: 50 },
    internal3: { type: Number, default: 0, min: 0, max: 50 },
    assignmentMarks: { type: Number, default: 0, min: 0, max: 20 },
    labMarks: { type: Number, default: 0, min: 0, max: 30 },
    total: { type: Number, default: 0 },
  },
  { timestamps: true }
);

marksSchema.index({ student: 1, subject: 1 }, { unique: true });
marksSchema.index({ department: 1, semester: 1, section: 1, subject: 1 });

marksSchema.pre('save', function (next) {
  this.total = (this.internal1 || 0) + (this.internal2 || 0) + (this.internal3 || 0) + (this.assignmentMarks || 0) + (this.labMarks || 0);
  next();
});

export default mongoose.model('Marks', marksSchema);
