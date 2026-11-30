import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';
import { User, type UserRole } from '../models/User.model.ts';
import { ApiError } from '../utils/ApiError.ts';

export const AUTH_COOKIE_NAME = 'oakhaven_token';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: 'active' | 'inactive';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

interface JwtPayload {
  sub: string;
  role: UserRole;
}

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function verifyCsrfGuardForCookieAuth(req: Request): void {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return;
  }
  const hasCustomHeader = req.get('X-Requested-With') === 'XMLHttpRequest';
  if (hasCustomHeader) {
    return;
  }
  const origin = req.get('Origin');
  const host = req.get('X-Forwarded-Host') || req.get('Host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return;
      }
    } catch {
      // fall through to error
    }
  }
  throw new ApiError(403, 'Cross-site request rejected');
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.get('Authorization');
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cookieToken =
      typeof req.cookies?.[AUTH_COOKIE_NAME] === 'string'
        ? req.cookies[AUTH_COOKIE_NAME]
        : '';

    const token = bearerToken || cookieToken;
    if (!token) {
      throw new ApiError(401, 'Authentication required. Please sign in.');
    }

    if (!bearerToken && cookieToken) {
      verifyCsrfGuardForCookieAuth(req);
    }

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    } catch {
      throw new ApiError(401, 'Your session has expired or is invalid. Please sign in again.');
    }

    const user = await User.findById(decoded.sub).select('name email role accountStatus');
    if (!user) {
      throw new ApiError(401, 'Account associated with this session no longer exists.');
    }

    if (user.accountStatus !== 'active') {
      throw new ApiError(403, 'This account has been deactivated. Contact clinic administration.');
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      accountStatus: user.accountStatus,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required.'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to perform this action.'));
      return;
    }
    next();
  };
}
