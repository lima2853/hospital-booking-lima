import { connectDatabase } from './config/db.ts';
import { env } from './config/env.ts';
import { attachApiErrorHandler, createApiApp } from './app.ts';
import { seedDatabase } from './seed/seedData.ts';
import { logger } from './utils/logger.ts';

async function bootstrapStandaloneServer(): Promise<void> {
  await connectDatabase();
  await seedDatabase();

  const app = createApiApp();
  attachApiErrorHandler(app);

  const port = env.standaloneServerPort;
  app.listen(port, '0.0.0.0', () => {
    logger.info(`Standalone Express API server listening on http://localhost:${port}`);
  });
}

bootstrapStandaloneServer().catch((err) => {
  logger.error('Failed to start standalone API server', {
    message: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});
