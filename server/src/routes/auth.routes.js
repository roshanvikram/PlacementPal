import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as auth from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  deleteAccountSchema,
} from '../validators/auth.schema.js';
import { env } from '../config/env.js';

const router = Router();

// Only credential endpoints are limited; /me is called on every page load.
const limiterOptions = {
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => env.isTest,
  handler: (req, res) =>
    res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMITED', message: 'Too many attempts, try again in 15 minutes' },
    }),
};
const authLimiter = rateLimit(limiterOptions);

router.post(
  '/register',
  authLimiter,
  validate({ body: registerSchema }),
  asyncHandler(auth.register)
);
// Separate limiter for login that only counts failures, so normal use never gets locked out.
const loginLimiter = rateLimit({ ...limiterOptions, skipSuccessfulRequests: true });

router.post('/login', loginLimiter, validate({ body: loginSchema }), asyncHandler(auth.login));
router.post('/logout', asyncHandler(auth.logout));
router.get('/me', requireAuth, asyncHandler(auth.me));
router.patch(
  '/me',
  requireAuth,
  validate({ body: updateProfileSchema }),
  asyncHandler(auth.updateMe)
);

router.post(
  '/forgot-password',
  authLimiter,
  validate({ body: forgotPasswordSchema }),
  asyncHandler(auth.forgotPassword)
);
router.post(
  '/reset-password',
  authLimiter,
  validate({ body: resetPasswordSchema }),
  asyncHandler(auth.resetPassword)
);
router.patch(
  '/password',
  requireAuth,
  validate({ body: changePasswordSchema }),
  asyncHandler(auth.changePassword)
);
router.delete(
  '/me',
  requireAuth,
  validate({ body: deleteAccountSchema }),
  asyncHandler(auth.deleteAccount)
);

export default router;
