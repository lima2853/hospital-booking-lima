import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.ts';
import { apiRateLimiter } from './middleware/rateLimiter.middleware.ts';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.ts';
import v1Router from './routes/index.ts';

export function createApiApp(ensureReady?: () => Promise<void>): express.Application {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      frameguard: false,
      crossOriginResourcePolicy: false,
      crossOriginOpenerPolicy: false,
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

  const apiCorsMiddleware = cors((req, callback) => {
    const originHeader = req.headers.origin;
    const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
    if (!origin) {
      callback(null, { origin: true, credentials: true });
      return;
    }

    let originHost = '';
    try {
      originHost = new URL(origin).host;
    } catch {
      callback(null, { origin: false });
      return;
    }

    const forwardedHost = req.headers['x-forwarded-host'];
    const hostHeader = req.headers.host;
    const requestHost =
      (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) ||
      (Array.isArray(hostHeader) ? hostHeader[0] : hostHeader) ||
      '';
    const isSameHost = Boolean(requestHost && originHost === requestHost);
    const isLocalhost =
      originHost.startsWith('localhost:') ||
      originHost === 'localhost' ||
      originHost.startsWith('127.0.0.1:') ||
      originHost === '127.0.0.1';
    const isAllowed =
      isSameHost ||
      isLocalhost ||
      allowedOrigins.has(origin) ||
      originHost.endsWith('.run.app');

    callback(null, { origin: isAllowed, credentials: true });
  });

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(cookieParser());

  if (ensureReady) {
    app.use('/api/v1', async (req, _res, next) => {
      if (req.path === '/health') {
        next();
        return;
      }
      try {
        await ensureReady();
        next();
      } catch (error) {
        next(error);
      }
    });
  }

  app.use('/api/v1', apiCorsMiddleware, apiRateLimiter, v1Router);
  app.use('/api/*', apiCorsMiddleware, notFoundHandler);

  return app;
}

export function attachApiErrorHandler(app: express.Application): void {
  app.use(errorHandler);
}
