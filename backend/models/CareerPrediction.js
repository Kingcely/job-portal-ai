import mongoose from 'mongoose';

const careerPredictionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    predictedRoles: [
      {
        roleTitle: { type: String, required: true },
        confidenceScore: { type: Number, required: true, min: 0, max: 100 },
        alignedSkills: [{ type: String }],
      },
    ],
    featuresEvaluated: {
      totalSkillsCount: Number,
      primarySkillDomain: String,
      experienceLevelYears: Number,
      educationField: String,
    },
    modelMetadata: {
      modelVersion: { type: String, default: 'v1.0-rf' },
      inferenceTimestamp: { type: Date, default: Date.now },
    },
  },
  { timestamps: true }
);

careerPredictionSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('CareerPrediction', careerPredictionSchema);