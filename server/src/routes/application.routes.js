import { Router } from 'express';
import * as apps from '../controllers/application.controller.js';
import * as rounds from '../controllers/round.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { idParams } from '../validators/common.js';
import {
  createApplicationSchema,
  updateApplicationSchema,
  updateStatusSchema,
  listQuerySchema,
} from '../validators/application.schema.js';
import { createRoundSchema } from '../validators/round.schema.js';

const router = Router();
router.use(requireAuth);

router
  .route('/')
  .get(validate({ query: listQuerySchema }), asyncHandler(apps.listApplications))
  .post(validate({ body: createApplicationSchema }), asyncHandler(apps.createApplication));

router
  .route('/:id')
  .get(validate({ params: idParams }), asyncHandler(apps.getApplication))
  .patch(
    validate({ params: idParams, body: updateApplicationSchema }),
    asyncHandler(apps.updateApplication)
  )
  .delete(validate({ params: idParams }), asyncHandler(apps.deleteApplication));

router.patch(
  '/:id/status',
  validate({ params: idParams, body: updateStatusSchema }),
  asyncHandler(apps.updateApplicationStatus)
);

router
  .route('/:id/rounds')
  .get(validate({ params: idParams }), asyncHandler(rounds.listRounds))
  .post(validate({ params: idParams, body: createRoundSchema }), asyncHandler(rounds.createRound));

export default router;
