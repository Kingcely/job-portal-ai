import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    companyName: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    skillsRequired: {
      type: [String],
      default: []
    },
    location: {
      city: { type: String, default: 'Bengaluru' },
      country: { type: String, default: 'India' },
      isRemote: { type: Boolean, default: false }
    },
    salaryRange: {
      min: { type: Number, default: 500000 },
      max: { type: Number, default: 1000000 }
    },
    jobType: {
      type: String,
      default: 'Full-time'
    },
    status: {
      type: String,
      enum: ['active', 'closed'],
      default: 'active'
    }
  },
  { timestamps: true }
);

const Job = mongoose.models.Job || mongoose.model('Job', jobSchema);
export default Job;