import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

const send = (res, status, code, message, details) =>
  res.status(status).json({
    success: false,
    error: { code, message, ...(details !== undefined && { details }) },
  });

// eslint-disable-next-line no-unused-vars -- Express needs 4 args to treat this as an error handler
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
    return send(res, 400, 'VALIDATION_ERROR', 'Invalid request data', details);
  }

  if (err instanceof mongoose.Error.CastError) {
    return send(res, 400, 'INVALID_ID', `Invalid value for ${err.path}`);
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
    return send(res, 400, 'VALIDATION_ERROR', 'Invalid request data', details);
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'field';
    const message = field === 'email' ? 'Email is already registered' : `Duplicate ${field}`;
    return send(res, 409, 'DUPLICATE', message);
  }

  // Malformed JSON body from express.json()
  if (err?.type === 'entity.parse.failed') {
    return send(res, 400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  if (err?.type === 'entity.too.large') {
    return send(res, 413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }

  if (err instanceof ApiError) {
    return send(res, err.status, err.code, err.message, err.details);
  }

  console.error(err);
  return send(
    res,
    500,
    'INTERNAL_ERROR',
    'Something went wrong',
    env.isProd ? undefined : { message: err?.message, stack: err?.stack }
  );
};
