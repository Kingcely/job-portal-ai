import SavedJob from '../models/SavedJob.js';
import Job from '../models/Job.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// Bookmark / Save a Job
export const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { notes } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return errorResponse(res, 404, 'Job not found');
    }

    const existingBookmark = await SavedJob.findOne({
      candidate: req.user._id,
      job: jobId,
    });

    if (existingBookmark) {
      return errorResponse(res, 400, 'Job is already bookmarked');
    }

    const savedJob = await SavedJob.create({
      candidate: req.user._id,
      job: jobId,
      notes: notes || '',
    });

    const populatedSavedJob = await SavedJob.findById(savedJob._id).populate({
      path: 'job',
      select: 'title companyName location salaryRange jobType experienceLevel status',
    });

    return successResponse(res, 201, 'Job bookmarked successfully', { savedJob: populatedSavedJob });
  } catch (error) {
    console.error('Save Job Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

// Remove Bookmark / Unsave a Job
export const unsaveJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const deleted = await SavedJob.findOneAndDelete({
      candidate: req.user._id,
      job: jobId,
    });

    if (!deleted) {
      return errorResponse(res, 404, 'Bookmarked job not found');
    }

    return successResponse(res, 200, 'Job removed from bookmarks');
  } catch (error) {
    console.error('Unsave Job Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

// Get All Saved Jobs for Logged-In Candidate
export const getMySavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        select: 'title companyName location salaryRange jobType experienceLevel status skillsRequired recruiter',
        populate: { path: 'recruiter', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'Saved jobs retrieved successfully', {
      total: savedJobs.length,
      savedJobs,
    });
  } catch (error) {
    console.error('Get Saved Jobs Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};