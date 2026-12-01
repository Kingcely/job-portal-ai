import mongoose from 'mongoose';

const aiAnalysisSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: ['Resume', 'JobDescription'],
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    extractedKeywords: [{ type: String }],
    normalizedSkills: [{ type: String }],
    sentimentSummary: {
      score: { type: Number, default: 0 },
      polarity: { type: String, default: 'Neutral' },
    },
    complexityScore: {
      type: Number,
      default: 0,
    },
    denseVectorEmbedding: [{ type: Number }],
  },
  { timestamps: true }
);

aiAnalysisSchema.index({ targetType: 1, targetId: 1 });

export default mongoose.model('AIAnalysis', aiAnalysisSchema);