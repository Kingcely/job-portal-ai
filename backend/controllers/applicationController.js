import Application from '../models/Application.js';
import Job from '../models/Job.js';

// @desc    Apply to a job
// @route   POST /api/applications/apply/:jobId
export const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    // req.user from auth middleware or mock fallback
    const candidateId = req.user?._id || req.user?.id || '6a968298c5545727adb36abb';

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check existing application
    const existing = await Application.findOne({ job: jobId, candidate: candidateId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Already applied for this job' });
    }

    const application = await Application.create({
      job: jobId,
      candidate: candidateId,
      status: 'Applied'
    });

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (error) {
    console.error('Application submit error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current candidate applications
// @route   GET /api/applications/my-applications
export const getMyApplications = async (req, res) => {
  try {
    const candidateId = req.user?._id || req.user?.id || '6a968298c5545727adb36abb';

    const applications = await Application.find({ candidate: candidateId })
      .populate({
        path: 'job',
        select: 'title companyName location salaryRange jobType skillsRequired'
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Fetch my-applications error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};