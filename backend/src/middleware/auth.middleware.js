import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
const AUTH_COOKIE_NAME = "teranga_token";
const STATE_CHANGING_METHODS = /* @__PURE__ */ new Set(["POST", "PUT", "PATCH", "DELETE"]);
function verifyCsrfGuardForCookieAuth(req) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return;
  }
  const hasCustomHeader = req.get("X-Requested-With") === "XMLHttpRequest";
  if (hasCustomHeader) {
    return;
  }
  const origin = req.get("Origin");
  const host = req.get("X-Forwarded-Host") || req.get("Host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return;
      }
    } catch {
    }
  }
  throw new ApiError(403, "Cross-site request rejected");
}
async function authenticate(req, _res, next) {
  try {
    const authHeader = req.get("Authorization");
    const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const cookieToken = typeof req.cookies?.[AUTH_COOKIE_NAME] === "string" ? req.cookies[AUTH_COOKIE_NAME] : "";
    const token = bearerToken || cookieToken;
    if (!token) {
      throw new ApiError(401, "Authentication required. Please sign in.");
    }
    if (!bearerToken && cookieToken) {
      verifyCsrfGuardForCookieAuth(req);
    }
    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret);
    } catch {
      throw new ApiError(401, "Your session has expired or is invalid. Please sign in again.");
    }
    const user = await User.findById(decoded.sub).select("name email role accountStatus");
    if (!user) {
      throw new ApiError(401, "Account associated with this session no longer exists.");
    }
    if (user.accountStatus !== "active") {
      throw new ApiError(403, "This account has been deactivated. Contact hospital administration.");
    }
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus
    };
    next();
  } catch (error) {
    next(error);
  }
}
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required."));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, "You do not have permission to perform this action."));
      return;
    }
    next();
  };
}
export {
  AUTH_COOKIE_NAME,
  authenticate,
  authorize
};
