import express from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// 1. Submit Application (Protected: Logged-in Candidate)
router.post('/apply/:jobId', protect, async (req, res) => {
  try {
    const { jobId } = req.params;
    const candidateEmail = req.user.email;
    const candidateName = req.user.name;
    const matchScore = req.body.matchScore || 85;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ success: false, message: 'Invalid Job ID format' });
    }

    const existingActive = await Application.findOne({
      jobId,
      candidateEmail,
      status: { $ne: 'Rejected' }
    });

    if (existingActive) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active application in review for this role.'
      });
    }

    const application = await Application.create({
      jobId,
      candidateName,
      candidateEmail,
      resumeUrl: req.user.resumeUrl || '',
      status: 'Applied',
      matchScore
    });

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (err) {
    console.error('[Application POST Error]:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Fetch Logged-in Candidate's Applications Tracker
router.get('/my-applications', protect, async (req, res) => {
  try {
    const applications = await Application.find({ candidateEmail: req.user.email })
      .populate('jobId')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: applications
    });
  } catch (err) {
    console.error('[My Applications GET Error]:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Recruiter Pipeline Board (Protected: Recruiters only)
router.get('/recruiter/all', protect, authorize('recruiter'), async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('jobId')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: applications
    });
  } catch (err) {
    console.error('[Recruiter Applicants GET Error]:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 4. Update Hiring Stage (Protected: Recruiters only)
router.patch('/:id/stage', protect, authorize('recruiter'), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStages = ['Applied', 'In Review', 'Shortlisted', 'Interview', 'Rejected'];
    if (!validStages.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid pipeline status' });
    }

    const updated = await Application.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('jobId');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Application record not found' });
    }

    return res.status(200).json({
      success: true,
      message: `Applicant stage updated to ${status}`,
      data: updated
    });
  } catch (err) {
    console.error('[Stage PATCH Error]:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;

// DELETE /api/applications/:id -> Job Seeker withdraws their own application
router.delete('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      candidateId: req.user._id
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    await application.deleteOne();
    return res.status(200).json({ success: true, message: 'Application withdrawn' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});