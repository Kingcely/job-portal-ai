import express from 'express';
import {
  saveJob,
  unsaveJob,
  getMySavedJobs,
} from '../controllers/savedJobController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// Apply auth middlewares to all saved-job routes
router.use(protect);
router.use(authorize('student', 'admin'));

router.get('/', getMySavedJobs);
router.post('/:jobId', saveJob);
router.delete('/:jobId', unsaveJob);

export default router;