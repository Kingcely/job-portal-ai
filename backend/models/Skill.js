import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      enum: [
        'Programming Language',
        'Framework/Library',
        'Database',
        'Cloud/DevOps',
        'AI/ML/Data Science',
        'Mobile Development',
        'Testing/QA',
        'Soft Skill',
        'Security',
        'Other',
      ],
      default: 'Other',
    },
    aliases: [{ type: String, lowercase: true, trim: true }],
    popularityIndex: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true }
);

skillSchema.index({ name: 1, aliases: 1 });

export default mongoose.model('Skill', skillSchema);