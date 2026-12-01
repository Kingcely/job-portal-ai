import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },
    candidateName: {
      type: String,
      default: 'Alex Morgan'
    },
    candidateEmail: {
      type: String,
      default: 'alex.morgan@example.com'
    },
    resumeUrl: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['Applied', 'In Review', 'Shortlisted', 'Interview', 'Rejected'],
      default: 'Applied'
    },
    matchScore: {
      type: Number,
      default: 85
    }
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, candidateEmail: 1 });

const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);
export default Application;