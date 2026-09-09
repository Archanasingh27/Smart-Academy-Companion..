import mongoose from 'mongoose';

const periodSchema = new mongoose.Schema(
  {
    time: { type: String, required: true },
    subject: { type: String, required: true },
    room: { type: String, default: '' },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    facultyName: { type: String, default: '' },
    section: { type: String, default: '' },
  },
  { _id: true }
);

const timetableSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    section: { type: String, required: true },
    periods: [periodSchema],
  },
  { timestamps: true }
);

timetableSchema.index({ department: 1, semester: 1, section: 1, day: 1 }, { unique: true });

export default mongoose.model('Timetable', timetableSchema);
