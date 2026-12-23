import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { attachApiErrorHandler, createApiApp } from "./app.js";
import { seedDatabase } from "./seed/seedData.js";
import { logger } from "./utils/logger.js";
async function bootstrapStandaloneServer() {
  await connectDatabase();
  await seedDatabase();
  const app = createApiApp();
  attachApiErrorHandler(app);
  const port = env.standaloneServerPort;
  app.listen(port, "0.0.0.0", () => {
    logger.info(`Standalone Express API server listening on http://localhost:${port}`);
  });
}
bootstrapStandaloneServer().catch((err) => {
  logger.error("Failed to start standalone API server", {
    message: err instanceof Error ? err.message : String(err)
  });
  process.exit(1);
});
