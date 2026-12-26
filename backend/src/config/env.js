import crypto from "node:crypto";
import dotenv from "dotenv";
dotenv.config();
const runtimeJwtFallback = crypto.randomBytes(32).toString("hex");
const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test" || process.env.VITEST === "true",
  port: Number(process.env.PORT) || 3000,
  standaloneServerPort: Number(process.env.API_PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  appUrl: process.env.APP_URL || "",
  apiUrl: process.env.API_URL?.trim() || "https://hospital-booking-lima.onrender.com",
  mongodbUri: process.env.MONGODB_URI?.trim() || "",
  jwtSecret: process.env.JWT_SECRET?.trim() || runtimeJwtFallback,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  staffRegistrationCode: process.env.STAFF_REGISTRATION_CODE?.trim() || "",
  cancellationWindowHours: Number(process.env.CANCELLATION_WINDOW_HOURS) || 12,
  reminderWindowHours: (() => {
    const val = Number(process.env.REMINDER_WINDOW_HOURS);
    return Number.isFinite(val) && val > 0 ? val : 24;
  })(),
  reminderIntervalMinutes: (() => {
    const val = Number(process.env.REMINDER_INTERVAL_MINUTES);
    return Number.isFinite(val) && val >= 1 ? val : 15;
  })(),
  enableReminderScheduler: process.env.ENABLE_REMINDER_SCHEDULER !== "false",
  smtp: {
    host: process.env.SMTP_HOST?.trim() || "",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER?.trim() || "",
    pass: process.env.SMTP_PASS?.trim() || "",
    from: process.env.SMTP_FROM?.trim() || "Teranga Hospital <no-reply@teranga.med>"
  }
};
export {
  env
};
