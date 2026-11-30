import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './server/src/config/db.ts';
import { env } from './server/src/config/env.ts';
import { attachApiErrorHandler, createApiApp } from './server/src/app.ts';
import { logger } from './server/src/utils/logger.ts';

async function startServer(): Promise<void> {
  await connectDatabase();

  const app = createApiApp();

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
