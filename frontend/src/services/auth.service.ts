import { apiRequest } from './api';
import type {
  AuthConfig,
  LoginPayload,
  RegisterPayload,
  RegisterStaffPayload,
  User,
} from '../types/index';

export async function fetchAuthConfig(): Promise<AuthConfig> {
  const response = await apiRequest<AuthConfig>('/auth/config', { method: 'GET' });
  return response.data;
}

export async function registerPatientAccount(payload: RegisterPayload): Promise<User> {
  const response = await apiRequest<{ user: User }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data.user;
}

export async function registerStaffAccount(payload: RegisterStaffPayload): Promise<User> {
  const response = await apiRequest<{ user: User }>('/auth/register-staff', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data.user;
}

export async function loginAccount(payload: LoginPayload): Promise<User> {
  const response = await apiRequest<{ user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data.user;
}

export async function logoutAccount(): Promise<void> {
  await apiRequest<null>('/auth/logout', {
    method: 'POST',
  });
}

export async function fetchCurrentUser(): Promise<User> {
  const response = await apiRequest<{ user: User }>('/auth/me', {
    method: 'GET',
  });
  return response.data.user;
}

export async function requestPasswordResetEmail(
  email: string
): Promise<{ resetRequested: boolean; devResetToken?: string }> {
  const response = await apiRequest<{ resetRequested: boolean; devResetToken?: string }>(
    '/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify({ email }),
    }
  );
  return response.data;
}

export async function resetAccountPassword(payload: {
  token: string;
  password: string;
}): Promise<void> {
  await apiRequest<null>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
