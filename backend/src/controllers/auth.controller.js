import { env } from "../config/env.js";
import { AUTH_COOKIE_NAME } from "../middleware/auth.middleware.js";
import {
  getUserProfileById,
  loginUser,
  registerPatient,
  registerStaffAccount,
  requestPasswordReset,
  resetUserPassword
} from "../services/auth.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
function buildAuthCookieOptions(req) {
  const forwardedProto = req.get("X-Forwarded-Proto");
  const isHttps = req.secure || forwardedProto === "https";
  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    ...isHttps ? { partitioned: true } : {},
    maxAge: 7 * 24 * 60 * 60 * 1000,
    // 7 days
    path: "/"
  };
}
async function register(req, res, next) {
  try {
    const { user, token } = await registerPatient(req.body);
    res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(req));
    sendSuccess(res, {
      statusCode: 201,
      message: "Patient account created successfully",
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}
async function registerStaff(req, res, next) {
  try {
    const { user, token } = await registerStaffAccount(req.body);
    res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(req));
    sendSuccess(res, {
      statusCode: 201,
      message: `${user.role === "doctor" ? "Doctor" : "Manager"} account created successfully`,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}
function getAuthConfig(_req, res) {
  sendSuccess(res, {
    statusCode: 200,
    message: "Authentication configuration retrieved",
    data: {
      staffCodeRequired: Boolean(env.staffRegistrationCode),
      staffSelfRegistrationEnabled: true
    }
  });
}
async function login(req, res, next) {
  try {
    const { user, token } = await loginUser(req.body);
    res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(req));
    sendSuccess(res, {
      statusCode: 200,
      message: "Signed in successfully",
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}
function logout(req, res) {
  const opts = buildAuthCookieOptions(req);
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    ...opts.partitioned ? { partitioned: true } : {},
    path: "/"
  });
  sendSuccess(res, {
    statusCode: 200,
    message: "Signed out successfully",
    data: null
  });
}
async function getMe(req, res, next) {
  try {
    const user = await getUserProfileById(req.user.id);
    sendSuccess(res, {
      statusCode: 200,
      message: "Authenticated user retrieved",
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}
async function forgotPassword(req, res, next) {
  try {
    const result = await requestPasswordReset(req.body.email);
    sendSuccess(res, {
      statusCode: 200,
      message: "If an active account matches that email address, password reset instructions have been prepared.",
      data: result
    });
  } catch (error) {
    next(error);
  }
}
async function resetPassword(req, res, next) {
  try {
    await resetUserPassword(req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: "Password updated successfully. You may now sign in with your new password.",
      data: null
    });
  } catch (error) {
    next(error);
  }
}
export {
  forgotPassword,
  getAuthConfig,
  getMe,
  login,
  logout,
  register,
  registerStaff,
  resetPassword
};
