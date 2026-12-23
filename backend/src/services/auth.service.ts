import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.ts';
import { User, type IUser } from '../models/User.model.ts';
import { PatientProfile } from '../models/PatientProfile.model.ts';
import { DoctorProfile } from '../models/DoctorProfile.model.ts';
import { ApiError } from '../utils/ApiError.ts';
import type {
  LoginInput,
  RegisterInput,
  RegisterStaffInput,
  ResetPasswordInput,
} from '../validators/auth.validator.ts';

const BCRYPT_SALT_ROUNDS = 12;

export interface SafeUserPayload {
  id: string;
  name: string;
  email: string;
  role: IUser['role'];
  accountStatus: IUser['accountStatus'];
  lastLoginAt: Date | null;
  createdAt: Date;
  profile?: Record<string, unknown> | null;
}

function signAccessToken(user: IUser): string {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
    }
  );
}

async function buildSafeUserPayload(user: IUser): Promise<SafeUserPayload> {
  let profile: Record<string, unknown> | null = null;

  if (user.role === 'patient') {
    const patientProfile = await PatientProfile.findOne({ user: user._id }).lean();
    profile = patientProfile ? (patientProfile as unknown as Record<string, unknown>) : null;
  } else if (user.role === 'doctor') {
    const doctorProfile = await DoctorProfile.findOne({ user: user._id }).lean();
    profile = doctorProfile ? (doctorProfile as unknown as Record<string, unknown>) : null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
    profile,
  };
}

export async function registerPatient(
  input: RegisterInput
): Promise<{ user: SafeUserPayload; token: string }> {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists', [
      { field: 'email', message: 'Email address is already registered' },
    ]);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: 'patient', // Enforced server-side regardless of request payload
    accountStatus: 'active',
    lastLoginAt: new Date(),
  });

  await PatientProfile.create({
    user: user._id,
    phone: input.phone || '',
    dateOfBirth: input.dateOfBirth || null,
    gender: input.gender || 'prefer_not_to_say',
    address: input.address || '',
  });

  const token = signAccessToken(user);
  const safeUser = await buildSafeUserPayload(user);

  return { user: safeUser, token };
}

function verifyStaffAccessCode(providedCode: string): boolean {
  const configuredCode = env.staffRegistrationCode;
  if (!configuredCode) {
    return true;
  }
  const expectedBuf = Buffer.from(configuredCode);
  const providedBuf = Buffer.from(providedCode || '');
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export async function registerStaffAccount(
  input: RegisterStaffInput
): Promise<{ user: SafeUserPayload; token: string }> {
  if (!verifyStaffAccessCode(input.staffCode || '')) {
    throw new ApiError(
      403,
      env.staffRegistrationCode
        ? 'Invalid clinic authorization code for staff registration'
        : 'Staff self-registration is disabled in production. Please contact a clinic manager.'
    );
  }

  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists', [
      { field: 'email', message: 'Email address is already registered' },
    ]);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: input.role,
    accountStatus: 'active',
    lastLoginAt: new Date(),
  });

  if (input.role === 'doctor') {
    await DoctorProfile.create({
      user: user._id,
      specialty: input.specialty,
      qualifications: input.qualifications,
      yearsOfExperience: input.yearsOfExperience ?? 5,
      consultationDurationMinutes: 30,
      availabilityStatus: 'available',
      accountStatus: 'active',
    });
  }

  const token = signAccessToken(user);
  const safeUser = await buildSafeUserPayload(user);

  return { user: safeUser, token };
}

export async function loginUser(
  input: LoginInput
): Promise<{ user: SafeUserPayload; token: string }> {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email address or password');
  }

  if (user.accountStatus !== 'active') {
    throw new ApiError(
      403,
      'Your account is currently inactive. Please contact Teranga Hospital administration.'
    );
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email address or password');
  }

  if (input.expectedRole && user.role !== input.expectedRole) {
    throw new ApiError(
      403,
      `This account is registered under the ${user.role} portal, not ${input.expectedRole}. Switch the role selector to ${user.role} to sign in.`
    );
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signAccessToken(user);
  const safeUser = await buildSafeUserPayload(user);

  return { user: safeUser, token };
}

export async function getUserProfileById(userId: string): Promise<SafeUserPayload> {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return buildSafeUserPayload(user);
}

export async function requestPasswordReset(
  email: string
): Promise<{ resetRequested: boolean; devResetToken?: string }> {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || user.accountStatus !== 'active') {
    return { resetRequested: true };
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
  await user.save();

  return {
    resetRequested: true,
    ...(env.isProd ? {} : { devResetToken: rawToken }),
  };
}

export async function resetUserPassword(input: ResetPasswordInput): Promise<void> {
  const tokenHash = crypto.createHash('sha256').update(input.token).digest('hex');
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Password reset link is invalid or has expired');
  }

  user.passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpiresAt = null;
  await user.save();
}
