import { Router } from 'express';
import * as rounds from '../controllers/round.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { roundParams, roundRangeSchema, updateRoundSchema } from '../validators/round.schema.js';

const router = Router();
router.use(requireAuth);

router.get('/', validate({ query: roundRangeSchema }), asyncHandler(rounds.listRoundsInRange));

router
  .route('/:roundId')
  .patch(
    validate({ params: roundParams, body: updateRoundSchema }),
    asyncHandler(rounds.updateRound)
  )
  .delete(validate({ params: roundParams }), asyncHandler(rounds.deleteRound));

export default router;
