// Profile routes: student profile and analytics (all authenticated).
import { Router } from 'express';
import { getProfile, updatePreferences, getAnalytics, getWeakAreas, nextStep } from '../controllers/profileController';
import { requireAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.use(requireAuth);

router.get('/', asyncHandler(getProfile));
router.patch('/preferences', asyncHandler(updatePreferences));
router.get('/analytics', asyncHandler(getAnalytics));
router.get('/weak-areas', asyncHandler(getWeakAreas));
router.get('/next-step', asyncHandler(nextStep));

export default router;
