import type { CookieOptions, NextFunction, Request, Response } from 'express';
import { env } from '../config/env.ts';
import { AUTH_COOKIE_NAME } from '../middleware/auth.middleware.ts';
import {
  getUserProfileById,
  loginUser,
  registerPatient,
  registerStaffAccount,
  requestPasswordReset,
  resetUserPassword,
} from '../services/auth.service.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';

function buildAuthCookieOptions(req: Request): CookieOptions & { partitioned?: boolean } {
  const forwardedProto = req.get('X-Forwarded-Proto');
  const isHttps = req.secure || forwardedProto === 'https';

  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {}),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { user, token } = await registerPatient(req.body);
    res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(req));

    sendSuccess(res, {
      statusCode: 201,
      message: 'Patient account created successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function registerStaff(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { user, token } = await registerStaffAccount(req.body);
    res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(req));

    sendSuccess(res, {
      statusCode: 201,
      message: `${user.role === 'doctor' ? 'Doctor' : 'Manager'} account created successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export function getAuthConfig(_req: Request, res: Response): void {
  sendSuccess(res, {
    statusCode: 200,
    message: 'Authentication configuration retrieved',
    data: {
      staffCodeRequired: Boolean(env.staffRegistrationCode),
      staffSelfRegistrationEnabled: true,
    },
  });
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { user, token } = await loginUser(req.body);
    res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(req));

    sendSuccess(res, {
      statusCode: 200,
      message: 'Signed in successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export function logout(req: Request, res: Response): void {
  const opts = buildAuthCookieOptions(req);
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    ...(opts.partitioned ? { partitioned: true } : {}),
    path: '/',
  });

  sendSuccess(res, {
    statusCode: 200,
    message: 'Signed out successfully',
    data: null,
  });
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await getUserProfileById(req.user!.id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Authenticated user retrieved',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await requestPasswordReset(req.body.email);
    sendSuccess(res, {
      statusCode: 200,
      message:
        'If an active account matches that email address, password reset instructions have been prepared.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await resetUserPassword(req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Password updated successfully. You may now sign in with your new password.',
      data: null,
    });
  } catch (error) {
    next(error);
  }
}
