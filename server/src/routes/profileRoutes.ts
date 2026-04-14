// Profile routes: student profile and analytics.
import { Router } from 'express';
import { getProfile, updatePreferences, getAnalytics, getWeakAreas } from '../controllers/profileController';

const router = Router();

router.get('/', getProfile);
router.patch('/preferences', updatePreferences);
router.get('/analytics', getAnalytics);
router.get('/weak-areas', getWeakAreas);

export default router;
