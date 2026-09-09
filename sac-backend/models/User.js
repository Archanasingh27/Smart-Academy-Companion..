import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['admin', 'faculty', 'student'], required: true },
    phone: { type: String, default: '' },
    avatar: { type: String, default: '' },
    department: { type: String, required: true, trim: true, default: 'Computer Science and Engineering' },

    // Student-only
    rollNo: { type: String, sparse: true, unique: true, trim: true },
    semester: { type: Number },
    section: { type: String, trim: true },

    // Faculty-only
    empId: { type: String, sparse: true, unique: true, trim: true },
    designation: { type: String, default: 'Assistant Professor' },
    subjects: [{ type: String }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
