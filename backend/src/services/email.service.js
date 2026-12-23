import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";
const devEmailLog = [];
class SmtpEmailProvider {
  transporter;
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass
      }
    });
  }
  async send(message) {
    const info = await this.transporter.sendMail({
      from: env.smtp.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html
    });
    return {
      provider: "smtp",
      delivered: true,
      messageId: info.messageId
    };
  }
}
class DevelopmentEmailLogger {
  async send(message) {
    devEmailLog.push({
      ...message,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    if (devEmailLog.length > 50) {
      devEmailLog.shift();
    }
    logger.info("Development email logger recorded notification", {
      provider: "dev-logger",
      subject: message.subject
    });
    return {
      provider: "dev-logger",
      delivered: false
    };
  }
}
function createEmailProvider() {
  if (env.smtp.host && env.smtp.user && env.smtp.pass) {
    return new SmtpEmailProvider();
  }
  return new DevelopmentEmailLogger();
}
const emailProvider = createEmailProvider();
async function dispatchNotificationEmail(message) {
  try {
    return await emailProvider.send(message);
  } catch (error) {
    logger.error("Email dispatch failed", {
      message: error instanceof Error ? error.message : String(error)
    });
    return {
      provider: env.smtp.host ? "smtp" : "dev-logger",
      delivered: false
    };
  }
}
function getEmailProviderMode() {
  return env.smtp.host && env.smtp.user && env.smtp.pass ? "smtp" : "dev-logger";
}
function getRecentDevEmails() {
  return [...devEmailLog];
}
export {
  dispatchNotificationEmail,
  getEmailProviderMode,
  getRecentDevEmails
};
