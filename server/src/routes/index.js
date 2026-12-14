import { Router } from 'express';
import authRoutes from './auth.routes.js';
import applicationRoutes from './application.routes.js';
import roundRoutes from './round.routes.js';
import statsRoutes from './stats.routes.js';
import { openingRoutes, companyRoutes } from './opening.routes.js';
import { taskRoutes, contactRoutes, questionRoutes, documentRoutes } from './resource.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/applications', applicationRoutes);
router.use('/rounds', roundRoutes);
router.use('/stats', statsRoutes);
router.use('/tasks', taskRoutes);
router.use('/contacts', contactRoutes);
router.use('/questions', questionRoutes);
router.use('/documents', documentRoutes);
router.use('/openings', openingRoutes);
router.use('/companies', companyRoutes);

export default router;
