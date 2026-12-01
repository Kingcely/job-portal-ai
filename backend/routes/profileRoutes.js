import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { createRequire } from 'module';
import User from '../models/User.js';
import Job from '../models/Job.js';
import { protect } from '../middleware/authMiddleware.js';

const require = createRequire(import.meta.url);
const pdfParseModule = require('pdf-parse');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${req.user._id}-${Date.now()}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  }
});

const TECH_KEYWORDS = [
  'React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'TypeScript',
  'Python', 'Java', 'C++', 'C', 'HTML', 'CSS', 'Tailwind', 'Redux',
  'Next.js', 'SQL', 'PostgreSQL', 'MySQL', 'Docker', 'Kubernetes',
  'AWS', 'Git', 'GitHub', 'REST API', 'GraphQL', 'Machine Learning',
  'TensorFlow', 'PyTorch', 'Pandas', 'Scikit-Learn', 'Streamlit', 'Redis',
  'Spring Boot', 'Angular', 'Vue', 'Django', 'Flask', 'FastAPI', 'Azure', 'GCP'
];

const extractSkillsFromText = (text) => {
  const lowerText = text.toLowerCase();
  return TECH_KEYWORDS.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9])${escaped.toLowerCase()}($|[^a-zA-Z0-9])`, 'i');
    return regex.test(lowerText);
  });
};

// Compatible with both pdf-parse v1 (function) and v2 (PDFParse class)
const parsePdfText = async (dataBuffer) => {
  if (typeof pdfParseModule === 'function') {
    const res = await pdfParseModule(dataBuffer);
    return res.text || '';
  }
  if (pdfParseModule.PDFParse) {
    const parser = new pdfParseModule.PDFParse({ data: dataBuffer });
    const res = await parser.getText();
    return res.text || '';
  }
  return '';
};

const calculateMatchScore = (jobSkills = [], candidateSkills = []) => {
  if (!jobSkills || jobSkills.length === 0) return { score: 80, matchedSkills: [] };
  const cLower = candidateSkills.map((s) => s.toLowerCase());
  const matchedSkills = jobSkills.filter((s) => cLower.includes(s.toLowerCase()));
  const score = Math.min(99, Math.max(50, Math.round(50 + (matchedSkills.length / jobSkills.length) * 49)));
  return { score, matchedSkills };
};

router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/', protect, async (req, res) => {
  try {
    const { name, title, bio, skills } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (name) user.name = name;
    if (title !== undefined) user.title = title;
    if (bio !== undefined) user.bio = bio;
    if (skills !== undefined) {
      user.skills = Array.isArray(skills)
        ? skills
        : skills.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const updatedUser = await user.save();
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/upload-resume', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No resume file uploaded' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    user.resumeUrl = fileUrl;
    user.resumeOriginalName = req.file.originalname;

    let extractedSkills = [];

    if (path.extname(req.file.originalname).toLowerCase() === '.pdf') {
      try {
        const dataBuffer = fs.readFileSync(req.file.path);
        const text = await parsePdfText(dataBuffer);
        extractedSkills = extractSkillsFromText(text);

        if (extractedSkills.length > 0) {
          user.skills = extractedSkills;
        }
      } catch (parseErr) {
        console.error('[PDF Parse Error]:', parseErr.message);
      }
    }

    await user.save();

    const activeJobs = await Job.find({ status: 'active' });
    const rankedJobs = activeJobs
      .map((job) => {
        const { score, matchedSkills } = calculateMatchScore(job.skillsRequired, user.skills);
        return {
          ...job.toObject(),
          matchScore: score,
          matchedSkills
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    return res.status(200).json({
      success: true,
      message:
        extractedSkills.length > 0
          ? `Resume analyzed! Extracted ${extractedSkills.length} skills & matched against ${rankedJobs.length} jobs.`
          : `Resume uploaded & matched against ${rankedJobs.length} jobs using your profile skills!`,
      data: user,
      extractedSkills,
      topMatches: rankedJobs.slice(0, 3)
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;