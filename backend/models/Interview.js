import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    durationMinutes: {
      type: Number,
      default: 45,
    },
    interviewType: {
      type: String,
      enum: ['Technical', 'HR', 'Managerial', 'Coding Round'],
      default: 'Technical',
    },
    meetingLink: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
      default: 'Scheduled',
    },
    notes: {
      type: String,
      default: '',
    },
    candidateFeedbackRating: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  { timestamps: true }
);

interviewSchema.index({ candidate: 1, scheduledDate: 1 });
interviewSchema.index({ recruiter: 1, scheduledDate: 1 });

export default mongoose.model('Interview', interviewSchema);