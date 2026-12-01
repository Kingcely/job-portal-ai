import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide internship title'],
      trim: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    requiredSkills: [{ type: String, required: true, trim: true }],
    preferredSkills: [{ type: String, trim: true }],
    durationMonths: {
      type: Number,
      required: [true, 'Please specify duration in months'],
      min: 1,
      max: 12,
    },
    stipend: {
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      isPerformanceBased: { type: Boolean, default: false },
      type: {
        type: String,
        enum: ['Fixed', 'Negotiable', 'Unpaid'],
        default: 'Fixed',
      },
    },
    workMode: {
      type: String,
      enum: ['On-site', 'Hybrid', 'Remote'],
      default: 'Remote',
    },
    location: {
      city: { type: String, default: 'Flexible' },
      country: { type: String, default: 'India' },
    },
    ppoOpportunity: {
      type: Boolean,
      default: false,
    },
    openings: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['Active', 'Closed', 'Draft'],
      default: 'Active',
    },
    deadline: {
      type: Date,
    },
  },
  { timestamps: true }
);

internshipSchema.index({ title: 'text', requiredSkills: 'text' });

export default mongoose.model('Internship', internshipSchema);