import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './server/src/config/db.ts';
import { env } from './server/src/config/env.ts';
import { attachApiErrorHandler, createApiApp } from './server/src/app.ts';
import { seedDatabase } from './server/src/seed/seedData.ts';
import { logger } from './server/src/utils/logger.ts';

async function startServer(): Promise<void> {
  const readyPromise = (async () => {
    await connectDatabase();
    await seedDatabase();
  })();

  // Log startup initialization errors cleanly rather than silently swallowing them
  readyPromise.catch((error) => {
    logger.error('Database initialization failed', {
      message: error instanceof Error ? error.message : String(error),
    });
  });

  const app = createApiApp();

  // Ensure DB & seed data are ready before handling non-health API requests
  app.use('/api/v1', async (req, _res, next) => {
    if (req.path === '/health') {
      next();
      return;
    }
    try {
      await readyPromise;
      next();
    } catch (error) {
      next(error);
    }
  });

  if (!env.isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  attachApiErrorHandler(app);

  app.listen(env.port, '0.0.0.0', () => {
    logger.info(`Oakhaven Medical server running on http://0.0.0.0:${env.port}`);
  });
}

startServer().catch((error) => {
  logger.error('Server failed to start', {
    message: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
