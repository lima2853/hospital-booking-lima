import type { Request, Response } from 'express';
import { getDatabaseStatus } from '../config/db.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';
import { env } from '../config/env.ts';

export function getHealthStatus(_req: Request, res: Response): void {
  const db = getDatabaseStatus();

  sendSuccess(res, {
    statusCode: db.connected ? 200 : 503,
    message: db.connected ? 'Service is healthy' : 'Database connection unavailable',
    data: {
      service: 'Oakhaven Medical Appointment API',
      apiVersion: 'v1',
      environment: env.nodeEnv,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      database: db,
    },
  });
}
