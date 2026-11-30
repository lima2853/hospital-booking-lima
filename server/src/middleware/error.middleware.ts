import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError.ts';
import { env } from '../config/env.ts';
import { logger } from '../utils/logger.ts';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: 'Database validation failed',
      errors,
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier format for field "${err.path}"`,
      errors: [{ field: err.path, message: 'Invalid ID format' }],
    });
  }

  const mongoDuplicate = err as { code?: number; keyPattern?: Record<string, unknown> };
  if (mongoDuplicate && mongoDuplicate.code === 11000) {
    const field = Object.keys(mongoDuplicate.keyPattern || {})[0] || 'record';
    const message =
      field === 'email'
        ? 'An account with this email address already exists'
        : field === 'startTime' || field === 'doctor'
          ? 'The selected appointment slot is no longer available'
          : `Duplicate value for ${field}`;
    return res.status(409).json({
      success: false,
      message,
      errors: [{ field, message }],
    });
  }

  logger.error('Unhandled server error', {
    errorName: err instanceof Error ? err.name : 'UnknownError',
    message: env.isProd ? 'Internal server error' : err instanceof Error ? err.message : String(err),
  });

  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred. Please try again later.',
    errors: [],
  });
}
