import mongoose from 'mongoose';

const searchHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    queryText: {
      type: String,
      required: true,
      trim: true,
    },
    filtersApplied: {
      location: String,
      jobType: String,
      workMode: String,
      minSalary: Number,
    },
    resultsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

searchHistorySchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('SearchHistory', searchHistorySchema);