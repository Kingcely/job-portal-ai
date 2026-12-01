import mongoose from 'mongoose';

const skillGapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetJob: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    matchPercentage: {
      type: Number,
      required: true,
    },
    matchedSkills: [{ type: String }],
    missingCriticalSkills: [{ type: String }],
    missingOptionalSkills: [{ type: String }],
    learningRoadmap: [
      {
        skill: { type: String, required: true },
        priority: {
          type: String,
          enum: ['High', 'Medium', 'Low'],
          default: 'Medium',
        },
        recommendedResources: [
          {
            title: String,
            type: { type: String, enum: ['Course', 'Documentation', 'Book', 'Video'] },
            url: String,
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

skillGapSchema.index({ user: 1, targetJob: 1 }, { unique: true });

export default mongoose.model('SkillGap', skillGapSchema);