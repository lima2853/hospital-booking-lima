import { Router } from "express";
import {
  forgotPassword,
  getAuthConfig,
  getMe,
  login,
  logout,
  register,
  registerStaff,
  resetPassword
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authRateLimiter } from "../middleware/rateLimiter.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  registerStaffSchema,
  resetPasswordSchema
} from "../validators/auth.validator.js";
const router = Router();
router.get("/config", getAuthConfig);
router.post("/register", authRateLimiter, validateRequest({ body: registerSchema }), register);
router.post(
  "/register-staff",
  authRateLimiter,
  validateRequest({ body: registerStaffSchema }),
  registerStaff
);
router.post("/login", authRateLimiter, validateRequest({ body: loginSchema }), login);
router.post("/logout", logout);
router.get("/me", authenticate, getMe);
router.post(
  "/forgot-password",
  authRateLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  forgotPassword
);
router.post(
  "/reset-password",
  authRateLimiter,
  validateRequest({ body: resetPasswordSchema }),
  resetPassword
);
var stdin_default = router;
export {
  stdin_default as default
};
