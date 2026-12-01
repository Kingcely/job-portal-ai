import mongoose from 'mongoose';

const jobViewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    viewDurationSeconds: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

jobViewSchema.index({ user: 1, job: 1 });
jobViewSchema.index({ createdAt: -1 });

export default mongoose.model('JobView', jobViewSchema);