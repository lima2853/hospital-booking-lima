import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.ts';
import { apiRateLimiter } from './middleware/rateLimiter.middleware.ts';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.ts';
import v1Router from './routes/index.ts';

export function createApiApp(): express.Application {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
    })
  );

  const allowedOrigins = new Set(
    [
      env.clientUrl,
      env.appUrl,
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
    ].filter(Boolean)
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.has(origin) || origin.endsWith('.run.app')) {
          callback(null, true);
          return;
        }
        callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(cookieParser());

  app.use('/api/v1', apiRateLimiter, v1Router);
  app.use('/api/*', notFoundHandler);

  return app;
}

export function attachApiErrorHandler(app: express.Application): void {
  app.use(errorHandler);
}
