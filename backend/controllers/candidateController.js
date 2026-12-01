import CandidateProfile from '../models/CandidateProfile.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const getMyProfile = async (req, res) => {
  try {
    let profile = await CandidateProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email role avatar'
    );

    if (!profile) {
      profile = await CandidateProfile.create({
        user: req.user._id,
        skills: [],
        education: [],
        experience: [],
        projects: [],
        certifications: [],
      });
      profile = await profile.populate('user', 'name email role avatar');
    }

    return successResponse(res, 200, 'Profile fetched successfully', { profile });
  } catch (error) {
    console.error('Get Profile Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { headline, bio, location, phone, website, github, linkedin, preferences } = req.body;

    const fieldsToUpdate = {};
    if (headline !== undefined) fieldsToUpdate.headline = headline;
    if (bio !== undefined) fieldsToUpdate.bio = bio;
    if (location !== undefined) fieldsToUpdate.location = location;
    if (phone !== undefined) fieldsToUpdate.phone = phone;
    if (website !== undefined) fieldsToUpdate.website = website;
    if (github !== undefined) fieldsToUpdate.github = github;
    if (linkedin !== undefined) fieldsToUpdate.linkedin = linkedin;
    if (preferences !== undefined) fieldsToUpdate.preferences = preferences;

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: fieldsToUpdate },
      { new: true, runValidators: true }
    ).populate('user', 'name email role avatar');

    return successResponse(res, 200, 'Profile updated successfully', { profile });
  } catch (error) {
    console.error('Update Profile Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

export const updateSkills = async (req, res) => {
  try {
    const { skills } = req.body;

    if (!Array.isArray(skills)) {
      return errorResponse(res, 400, 'Skills must be an array.');
    }

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: { skills } },
      { new: true }
    );

    return successResponse(res, 200, 'Skills updated successfully', {
      skills: profile.skills,
    });
  } catch (error) {
    console.error('Update Skills Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

export const addEducation = async (req, res) => {
  try {
    const { institution, degree, fieldOfStudy, startDate, endDate, grade } = req.body;

    if (!institution || !degree) {
      return errorResponse(res, 400, 'Institution and degree are required.');
    }

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $push: {
          education: { institution, degree, fieldOfStudy, startDate, endDate, grade },
        },
      },
      { new: true }
    );

    return successResponse(res, 201, 'Education added successfully', {
      education: profile.education,
    });
  } catch (error) {
    console.error('Add Education Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

export const addExperience = async (req, res) => {
  try {
    const { title, company, location, startDate, endDate, current, description } = req.body;

    if (!title || !company) {
      return errorResponse(res, 400, 'Job title and company name are required.');
    }

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $push: {
          experience: { title, company, location, startDate, endDate, current, description },
        },
      },
      { new: true }
    );

    return successResponse(res, 201, 'Experience added successfully', {
      experience: profile.experience,
    });
  } catch (error) {
    console.error('Add Experience Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

import Job from '../models/Job.js';
import { calculateMatchScore } from '../utils/aiMatcher.js';

export const getRecommendedJobs = async (req, res) => {
  try {
    const profile = await CandidateProfile.findOne({ user: req.user._id });
    if (!profile) {
      return errorResponse(res, 404, 'Candidate profile not found. Please setup profile first.');
    }

    const activeJobs = await Job.find({ status: 'active' }).populate('recruiter', 'name email');

    // Calculate score for each active job and sort descending
    const scoredJobs = activeJobs
      .map((job) => {
        const matchData = calculateMatchScore(profile, job);
        return {
          job,
          matchScore: matchData.totalScore,
          matchBreakdown: matchData.breakdown,
          matchedSkills: matchData.matchedSkills,
          missingSkills: matchData.missingSkills,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    return successResponse(res, 200, 'AI Recommended jobs fetched successfully', {
      total: scoredJobs.length,
      recommendations: scoredJobs,
    });
  } catch (error) {
    console.error('Recommended Jobs Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

// Upload & Attach Resume to Candidate Profile
export const uploadCandidateResume = async (req, res) => {
  try {
    if (!req.file) {
      return errorResponse(res, 400, 'Please upload a resume file (PDF or DOCX)');
    }

    // Standardize URL path for static file serving
    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    const profile = await CandidateProfile.findOneAndUpdate(
      { user: req.user._id },
      { resumeUrl },
      { new: true, upsert: true }
    );

    return successResponse(res, 200, 'Resume uploaded and attached to profile successfully', {
      resumeUrl,
      fileName: req.file.originalname,
      fileSize: `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`,
      profile,
    });
  } catch (error) {
    console.error('Upload Resume Error:', error);
    return errorResponse(res, 500, error.message || 'File upload failed');
  }
};