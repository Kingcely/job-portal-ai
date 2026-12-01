import mongoose from 'mongoose';

const savedJobSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    notes: {
      type: String,
      maxlength: 500,
      default: '',
    },
  },
  { timestamps: true }
);

// Prevent duplicate bookmarking of the same job by the same candidate
savedJobSchema.index({ candidate: 1, job: 1 }, { unique: true });

export default mongoose.model('SavedJob', savedJobSchema);