import express from 'express';
import {
  getMyProfile,
  updateProfile,
  updateSkills,
  addEducation,
  addExperience,
  getRecommendedJobs,
  uploadCandidateResume, // <-- Import here
} from '../controllers/candidateController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { uploadResume } from '../middlewares/upload.js'; // <-- Import multer middleware

const router = express.Router();

router.use(protect);
router.use(authorize('student', 'admin'));

router.get('/me', getMyProfile);
router.put('/me', updateProfile);
router.put('/skills', updateSkills);
router.post('/education', addEducation);
router.post('/experience', addExperience);
router.get('/recommendations', getRecommendedJobs);

// Upload resume endpoint (form-data field name: 'resume')
router.post('/upload-resume', uploadResume.single('resume'), uploadCandidateResume);

export default router;