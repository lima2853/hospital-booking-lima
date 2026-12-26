import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { attachApiErrorHandler, createApiApp } from "./app.js";
import { seedDatabase } from "./seed/seedData.js";
import { startReminderScheduler } from "./services/reminder.service.js";
import { logger } from "./utils/logger.js";
async function bootstrapStandaloneServer() {
  const readyPromise = (async () => {
    await connectDatabase();
    await seedDatabase();
  })();
  readyPromise
    .then(() => {
      startReminderScheduler();
    })
    .catch((err) => {
      logger.error("Database initialization failed", {
        message: err instanceof Error ? err.message : String(err)
      });
    });
  const app = createApiApp(() => readyPromise);
  attachApiErrorHandler(app);
  const port = Number(process.env.PORT) || env.standaloneServerPort;
  app.listen(port, "0.0.0.0", () => {
    logger.info(`Standalone Express API server listening on http://0.0.0.0:${port}`);
  });
}
bootstrapStandaloneServer().catch((err) => {
  logger.error("Failed to start standalone API server", {
    message: err instanceof Error ? err.message : String(err)
  });
  process.exit(1);
});
