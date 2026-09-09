import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    type: {
      type: String,
      enum: ['hackathon', 'guest_lecture', 'workshop', 'cultural', 'placement', 'seminar', 'notice'],
      required: true,
    },
    department: { type: String, default: 'All' },
    description: { type: String, default: '' },
    organizer: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registrationDeadline: { type: Date },
    maxParticipants: { type: Number, default: 100 },
    registeredStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

eventSchema.virtual('currentParticipants').get(function () {
  return this.registeredStudents?.length || 0;
});

eventSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Event', eventSchema);
