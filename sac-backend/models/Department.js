import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true },
    semester: { type: Number, required: true },
  },
  { _id: false }
);

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    semesters: { type: [Number], default: [1, 2, 3, 4, 5, 6, 7, 8] },
    sections: { type: [String], default: ['A', 'B'] },
    subjects: [subjectSchema],
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Department', departmentSchema);
