import mongoose from 'mongoose';

const recommendationSchema = new mongoose.Schema(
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
    compositeScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    scoreBreakdown: {
      skillScore: { type: Number, default: 0 },
      semanticScore: { type: Number, default: 0 },
      educationScore: { type: Number, default: 0 },
      experienceScore: { type: Number, default: 0 },
      locationScore: { type: Number, default: 0 },
      salaryScore: { type: Number, default: 0 },
      behavioralScore: { type: Number, default: 0 },
    },
    matchedSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    explanation: [
      {
        factor: { type: String },
        impact: { type: String, enum: ['Positive', 'Neutral', 'Negative'] },
        description: { type: String },
      },
    ],
    generatedAt: {
      type: Date,
      default: Date.now,
      expires: 604800, // Auto TTL expires in 7 days
    },
  },
  { timestamps: true }
);

recommendationSchema.index({ user: 1, compositeScore: -1 });
recommendationSchema.index({ user: 1, job: 1 }, { unique: true });

export default mongoose.model('Recommendation', recommendationSchema);