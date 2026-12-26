import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { connectDatabase } from './backend/src/config/db.js';
import { env } from './backend/src/config/env.js';
import { attachApiErrorHandler, createApiApp } from './backend/src/app.js';
import { seedDatabase } from './backend/src/seed/seedData.js';
import { startReminderScheduler } from './backend/src/services/reminder.service.js';
import { logger } from './backend/src/utils/logger.js';

async function startServer(): Promise<void> {
  const readyPromise = (async () => {
    await connectDatabase();
    await seedDatabase();
  })();

  readyPromise
    .then(() => {
      startReminderScheduler();
    })
    .catch((error) => {
      logger.error('Database initialization failed', {
        message: error instanceof Error ? error.message : String(error),
      });
    });

  const app = createApiApp(() => readyPromise);

  const distDir = path.resolve(import.meta.dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const hasDistBundle = fs.existsSync(distIndex);

  const docsFileName = 'Teranga_Hospital_Project_Documentation_Alimatou_Njie.docx';
  const docsPublicPath = path.resolve(import.meta.dirname, 'public', docsFileName);
  const docsDistPath = path.resolve(distDir, docsFileName);

  app.get([`/${docsFileName}`, '/download-documentation'], (_req, res) => {
    const filePath = fs.existsSync(docsPublicPath) ? docsPublicPath : docsDistPath;
    if (!fs.existsSync(filePath)) {
      res.status(404).send('Documentation file not found.');
      return;
    }
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    );
    res.setHeader('Content-Disposition', `attachment; filename="${docsFileName}"`);
    res.sendFile(filePath);
  });

  // Serve Vite dev middleware when invoked via `npm run dev` (or when dist/index.html is absent),
  // and serve the built dist/ bundle when running `npm start` / production.
  const isDevLifecycle =
    process.env.npm_lifecycle_event === 'dev' ||
    (process.env.NODE_ENV === 'development' && process.env.npm_lifecycle_event !== 'start');
  const serveProductionDist = hasDistBundle && (env.isProd || !isDevLifecycle);

  if (!serveProductionDist) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  attachApiErrorHandler(app);

  app.listen(env.port, '0.0.0.0', () => {
    logger.info(`Teranga Hospital server running on http://0.0.0.0:${env.port}`, {
      mode: serveProductionDist ? 'production-dist' : 'vite-dev',
    });
  });
}

startServer().catch((error) => {
  logger.error('Server failed to start', {
    message: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
