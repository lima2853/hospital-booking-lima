import { getDatabaseStatus } from "../config/db.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import { env } from "../config/env.js";
function getHealthStatus(_req, res) {
  const db = getDatabaseStatus();
  sendSuccess(res, {
    statusCode: db.connected ? 200 : 503,
    message: db.connected ? "Service is healthy" : "Database connection unavailable",
    data: {
      service: "Teranga Hospital Appointment API",
      apiVersion: "v1",
      environment: env.nodeEnv,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      database: db
    }
  });
}
export {
  getHealthStatus
};
