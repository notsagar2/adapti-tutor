// Chat routes: session lifecycle and message exchange (all authenticated).
import { Router } from 'express';
import { startSession, sendMessage, getSession, endSession, getHistory } from '../controllers/chatController';
import { requireAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.use(requireAuth);

router.post('/start', asyncHandler(startSession));
router.get('/history', asyncHandler(getHistory));
router.post('/:sessionId/message', asyncHandler(sendMessage));
router.get('/:sessionId', asyncHandler(getSession));
router.post('/:sessionId/end', asyncHandler(endSession));

export default router;
