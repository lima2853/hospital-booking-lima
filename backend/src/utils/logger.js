import { env } from "../config/env.js";
function formatLog(level, message, meta) {
  const timestamp = (/* @__PURE__ */ new Date()).toISOString();
  const suffix = meta && Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : "";
  return `[${timestamp}] [${level}] ${message}${suffix}`;
}
const logger = {
  info(message, meta) {
    if (!env.isTest) {
      console.log(formatLog("INFO", message, meta));
    }
  },
  warn(message, meta) {
    if (!env.isTest) {
      console.warn(formatLog("WARN", message, meta));
    }
  },
  error(message, meta) {
    console.error(formatLog("ERROR", message, meta));
  }
};
export {
  logger
};
