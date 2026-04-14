// Quiz routes: generation, retrieval, submission.
import { Router } from 'express';
import { generateQuiz, getQuiz, submitQuiz, getQuizHistory } from '../controllers/quizController';

const router = Router();

router.post('/generate', generateQuiz);
router.get('/history', getQuizHistory);
router.get('/:quizId', getQuiz);
router.post('/:quizId/submit', submitQuiz);

export default router;
