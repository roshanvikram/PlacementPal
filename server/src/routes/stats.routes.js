import { Router } from 'express';
import * as stats from '../controllers/stats.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { statsQuerySchema } from '../validators/stats.schema.js';

const router = Router();
router.use(requireAuth);

router.get('/overview', asyncHandler(stats.overview));
router.get('/activity', validate({ query: statsQuerySchema }), asyncHandler(stats.activity));
router.get('/upcoming', asyncHandler(stats.upcoming));
router.get('/recent', asyncHandler(stats.recent));
router.get('/goals', validate({ query: statsQuerySchema }), asyncHandler(stats.goals));
router.get('/notifications', asyncHandler(stats.notifications));

export default router;
