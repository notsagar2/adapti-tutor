// Course routes: catalog, skill tree, lesson, mastery verification.
import { Router } from 'express';
import {
  listCourses,
  getCourse,
  getTopic,
  verifyTopic,
  completeTopic,
} from '../controllers/courseController';
import { requireAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.use(requireAuth);

router.get('/', asyncHandler(listCourses));
router.get('/:courseId', asyncHandler(getCourse));
router.get('/:courseId/topics/:slug', asyncHandler(getTopic));
router.post('/:courseId/topics/:slug/verify', asyncHandler(verifyTopic));
router.post('/:courseId/topics/:slug/complete', asyncHandler(completeTopic));

export default router;
