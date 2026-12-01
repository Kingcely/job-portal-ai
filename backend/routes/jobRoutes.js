import express from 'express';
import Job from '../models/Job.js';

const router = express.Router();

const scoreJob = (jobSkills = [], candidateSkills = ['React', 'Node.js', 'MongoDB', 'JavaScript']) => {
  if (!jobSkills || jobSkills.length === 0) return 82;
  const cSkills = candidateSkills.map((s) => s.toLowerCase());
  const matches = jobSkills.filter((s) => cSkills.includes(s.toLowerCase())).length;
  return Math.min(98, Math.max(65, Math.round(60 + (matches / jobSkills.length) * 38)));
};

// 1. Recommended Route
router.get('/recommended', async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'active' }).sort({ createdAt: -1 });

    const ranked = jobs.map((j) => {
      const doc = j.toObject();
      return {
        ...doc,
        matchScore: scoreJob(doc.skillsRequired || [])
      };
    });

    ranked.sort((a, b) => b.matchScore - a.matchScore);

    return res.status(200).json({
      success: true,
      message: 'AI recommendations fetched successfully',
      data: {
        totalJobs: ranked.length,
        jobs: ranked
      }
    });
  } catch (err) {
    console.error('[Route Error /recommended]:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Fetch All Jobs (GET /api/jobs)
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      message: 'Jobs retrieved successfully',
      data: {
        totalJobs: jobs.length,
        jobs
      }
    });
  } catch (err) {
    console.error('[Route Error GET /api/jobs]:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Create Job (POST /api/jobs)
router.post('/', async (req, res) => {
  try {
    console.log('--> Recruiter POST /api/jobs received body:', req.body);
    const { title, companyName, description, skillsRequired, location, salaryRange, jobType } = req.body;

    if (!title || !companyName || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, companyName, and description are required fields.'
      });
    }

    const created = await Job.create({
      title,
      companyName,
      description,
      skillsRequired: Array.isArray(skillsRequired) ? skillsRequired : [],
      location: {
        city: location?.city || 'Bengaluru',
        country: location?.country || 'India',
        isRemote: Boolean(location?.isRemote)
      },
      salaryRange: {
        min: Number(salaryRange?.min) || 600000,
        max: Number(salaryRange?.max) || 1200000
      },
      jobType: jobType || 'Full-time',
      status: 'active'
    });

    console.log('--> Job successfully persisted in MongoDB! ID:', created._id);

    return res.status(201).json({
      success: true,
      message: 'Job vacancy created successfully',
      data: created
    });
  } catch (err) {
    console.error('--> Error creating job:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 4. Toggle Status (PATCH /api/jobs/:id/status)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    job.status = job.status === 'active' ? 'closed' : 'active';
    await job.save();

    return res.status(200).json({
      success: true,
      message: `Job status updated to ${job.status}`,
      data: job
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// 5. Single Job Route (GET /api/jobs/:id)
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    return res.status(200).json({ success: true, data: job });
  } catch (err) {
    return res.status(400).json({ success: false, message: 'Invalid Job ID' });
  }
});

export default router;