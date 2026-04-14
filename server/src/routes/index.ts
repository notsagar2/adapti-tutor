// Route aggregator: mounts all feature routers.
import { Router } from 'express';
import authRoutes from './authRoutes';
import chatRoutes from './chatRoutes';
import profileRoutes from './profileRoutes';
import quizRoutes from './quizRoutes';

const router = Router();
router.use('/auth', authRoutes);
router.use('/chat', chatRoutes);
router.use('/profile', profileRoutes);
router.use('/quiz', quizRoutes);

export default router;
