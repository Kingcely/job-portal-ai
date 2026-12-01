import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    rawExtractedText: {
      type: String,
      default: '',
    },
    parsedData: {
      skills: [{ type: String }],
      education: [
        {
          degree: String,
          institution: String,
          year: String,
        },
      ],
      experience: [
        {
          title: String,
          company: String,
          duration: String,
        },
      ],
      totalExperienceYears: { type: Number, default: 0 },
      contactInfo: {
        email: String,
        phone: String,
        linkedin: String,
        github: String,
      },
    },
    isDefault: {
      type: Boolean,
      default: true,
    },
    parsingStatus: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

resumeSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Resume', resumeSchema);