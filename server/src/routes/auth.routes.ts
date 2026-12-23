import { Router } from 'Express';
import {
  forgotPassword,
  getAuthConfig,
  getMe,
  login,
  logout,
  register,
  registerStaff,
  resetPassword,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rateLimiter.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  registerStaffSchema,
  resetPasswordSchema,
} from '../validators/auth.validator';

const router = Router();

router.get('/config', getAuthConfig);
router.post('/register', authRateLimiter, validateRequest({ body: registerSchema }), register);
router.post(
  '/register-staff',
  authRateLimiter,
  validateRequest({ body: registerStaffSchema }),
  registerStaff
);
router.post('/login', authRateLimiter, validateRequest({ body: loginSchema }), login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.post(
  '/forgot-password',
  authRateLimiter,
  validateRequest({ body: forgotPasswordSchema }),
  forgotPassword
);
router.post(
  '/reset-password',
  authRateLimiter,
  validateRequest({ body: resetPasswordSchema }),
  resetPassword
);

export default router;
