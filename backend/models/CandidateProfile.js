import mongoose from 'mongoose';

const candidateProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },
    bio: {
      type: String,
      maxlength: 1000,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: 'India' },
    },
    skills: [
      {
        name: { type: String, required: true, trim: true },
        level: {
          type: String,
          enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
          default: 'Intermediate',
        },
        yearsOfExperience: { type: Number, default: 0 },
      },
    ],
    education: [
      {
        institution: { type: String, required: true },
        degree: { type: String, required: true },
        fieldOfStudy: { type: String, required: true },
        startYear: { type: Number, required: true },
        endYear: { type: Number },
        grade: { type: String },
      },
    ],
    experience: [
      {
        title: { type: String, required: true },
        company: { type: String, required: true },
        location: { type: String },
        startDate: { type: Date, required: true },
        endDate: { type: Date },
        isCurrent: { type: Boolean, default: false },
        description: { type: String },
      },
    ],
    projects: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        technologies: [{ type: String }],
        link: { type: String },
        github: { type: String },
      },
    ],
    certifications: [
      {
        name: { type: String, required: true },
        issuer: { type: String, required: true },
        issueDate: { type: Date },
        credentialUrl: { type: String },
      },
    ],
    preferredRoles: [{ type: String }],
    preferredLocations: [{ type: String }],
    preferredJobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Any'],
      default: 'Any',
    },
    expectedSalary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
    },
    isRemotePreferred: {
      type: Boolean,
      default: false,
    },
    profileCompleteness: {
      type: Number,
      default: 20,
      min: 0,
      max: 100,
    },
  },
  { timestamps: true }
);

candidateProfileSchema.index({ 'skills.name': 1, 'location.city': 1 });

export default mongoose.model('CandidateProfile', candidateProfileSchema);