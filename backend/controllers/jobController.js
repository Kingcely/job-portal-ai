import Job from '../models/Job.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

// Create a new Job (Recruiters & Admins only)
export const createJob = async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      recruiter: req.user._id,
    };

    const job = await Job.create(jobData);

    return successResponse(res, 201, 'Job posted successfully', { job });
  } catch (error) {
    console.error('Create Job Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

// Get All Jobs with filtering, search, and pagination (Public / Candidates)
export const getAllJobs = async (req, res) => {
  try {
    const { keyword, skill, city, jobType, experienceLevel, page = 1, limit = 10 } = req.query;

    const query = { status: 'active' };

    // Search by title or company
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { companyName: { $regex: keyword, $options: 'i' } },
      ];
    }

    // Filter by skill
    if (skill) {
      query.skillsRequired = { $in: [new RegExp(skill, 'i')] };
    }

    // Filter by city
    if (city) {
      query['location.city'] = { $regex: city, $options: 'i' };
    }

    // Filter by job type
    if (jobType) {
      query.jobType = jobType;
    }

    // Filter by experience level
    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [jobs, totalJobs] = await Promise.all([
      Job.find(query)
        .populate('recruiter', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Job.countDocuments(query),
    ]);

    return successResponse(res, 200, 'Jobs retrieved successfully', {
      totalJobs,
      currentPage: Number(page),
      totalPages: Math.ceil(totalJobs / Number(limit)),
      jobs,
    });
  } catch (error) {
    console.error('Get All Jobs Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

// Get a single Job by ID
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiter', 'name email');

    if (!job) {
      return errorResponse(res, 404, 'Job not found');
    }

    return successResponse(res, 200, 'Job details fetched successfully', { job });
  } catch (error) {
    console.error('Get Job By ID Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

// Get Jobs posted by the logged-in Recruiter
export const getMyPostedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });

    return successResponse(res, 200, 'Your posted jobs fetched successfully', { jobs });
  } catch (error) {
    console.error('Get My Posted Jobs Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};

// Update Job Posting
export const updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return errorResponse(res, 404, 'Job not found');
    }

    if (job.recruiter.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return errorResponse(res, 403, 'Not authorized to update this job');
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 200, 'Job updated successfully', { job });
  } catch (error) {
    console.error('Update Job Error:', error);
    return errorResponse(res, 500, error.message || 'Server error');
  }
};