// Quiz routes: generation, retrieval, submission (all authenticated).
import { Router } from 'express';
import {
  generateQuiz,
  getQuiz,
  submitQuiz,
  submitQATurn,
  submitCodingAttempt,
  getQuizHistory,
  getPracticeStats,
} from '../controllers/quizController';
import { requireAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.use(requireAuth);

router.post('/generate', asyncHandler(generateQuiz));
router.get('/history', asyncHandler(getQuizHistory));
router.get('/stats', asyncHandler(getPracticeStats));
router.get('/:quizId', asyncHandler(getQuiz));
router.post('/:quizId/submit', asyncHandler(submitQuiz));
router.post('/:quizId/qa-turn', asyncHandler(submitQATurn));
router.post('/:quizId/code-submit', asyncHandler(submitCodingAttempt));

export default router;
