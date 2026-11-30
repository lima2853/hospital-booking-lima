import type { Response } from 'express';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function sendSuccess<T>(
  res: Response,
  options: {
    statusCode?: number;
    message: string;
    data: T;
    meta?: PaginationMeta;
  }
): Response {
  const { statusCode = 200, message, data, meta } = options;
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  });
}
