// Chat routes: session lifecycle and message exchange.
import { Router } from 'express';
import { startSession, sendMessage, getSession, endSession, getHistory } from '../controllers/chatController';

const router = Router();

router.post('/start', startSession);
router.get('/history', getHistory);
router.post('/:sessionId/message', sendMessage);
router.get('/:sessionId', getSession);
router.post('/:sessionId/end', endSession);

export default router;
