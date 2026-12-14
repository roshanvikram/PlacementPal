import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';
import { COOKIE_NAME } from '../controllers/auth.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Reads the JWT from the httpOnly cookie and attaches the user to req.user.
export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw ApiError.unauthorized();

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw ApiError.unauthorized('Session expired, please log in again');
  }

  // Load the user so a deleted account can't keep using an old token.
  const user = await User.findById(payload.sub).select('+passwordChangedAt');
  if (!user) throw ApiError.unauthorized();

  // A password change logs out every session that was started before it.
  if (user.passwordChangedAt && payload.iat * 1000 < user.passwordChangedAt.getTime()) {
    throw ApiError.unauthorized('Password was changed, please log in again');
  }

  req.user = user;
  next();
});
