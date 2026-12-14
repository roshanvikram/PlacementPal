import { Router } from 'express';
import * as c from '../controllers/opening.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { idParams } from '../validators/common.js';
import { openingQuerySchema, companyQuerySchema, slugParams } from '../validators/opening.schema.js';

export const openingRoutes = Router();
openingRoutes.use(requireAuth);
openingRoutes.get('/', validate({ query: openingQuerySchema }), asyncHandler(c.listOpenings));
openingRoutes.get('/recommended', asyncHandler(c.recommendedOpenings));
openingRoutes.get('/:id', validate({ params: idParams }), asyncHandler(c.getOpening));
openingRoutes.post('/:id/apply', validate({ params: idParams }), asyncHandler(c.applyToOpening));
openingRoutes
  .route('/:id/save')
  .put(validate({ params: idParams }), asyncHandler(c.saveOpening))
  .delete(validate({ params: idParams }), asyncHandler(c.unsaveOpening));

export const companyRoutes = Router();
companyRoutes.use(requireAuth);
companyRoutes.get('/', validate({ query: companyQuerySchema }), asyncHandler(c.listCompanies));
companyRoutes.get('/:slug', validate({ params: slugParams }), asyncHandler(c.getCompany));
