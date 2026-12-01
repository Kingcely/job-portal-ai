import mongoose from 'mongoose';

const recruiterProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    designation: {
      type: String,
      required: [true, 'Please specify your official designation'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide a contact phone number'],
    },
    officialEmail: {
      type: String,
      required: [true, 'Official corporate email required'],
      lowercase: true,
    },
    isVerifiedByAdmin: {
      type: Boolean,
      default: false,
    },
    verificationDocuments: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('RecruiterProfile', recruiterProfileSchema);