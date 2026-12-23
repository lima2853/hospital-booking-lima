import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.model.js";
import { PatientProfile } from "../models/PatientProfile.model.js";
import { DoctorProfile } from "../models/DoctorProfile.model.js";
import { ApiError } from "../utils/ApiError.js";
const BCRYPT_SALT_ROUNDS = 12;
function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn
    }
  );
}
async function buildSafeUserPayload(user) {
  let profile = null;
  if (user.role === "patient") {
    const patientProfile = await PatientProfile.findOne({ user: user._id }).lean();
    profile = patientProfile ? patientProfile : null;
  } else if (user.role === "doctor") {
    const doctorProfile = await DoctorProfile.findOne({ user: user._id }).lean();
    profile = doctorProfile ? doctorProfile : null;
  }
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
    profile
  };
}
async function registerPatient(input) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, "An account with this email address already exists", [
      { field: "email", message: "Email address is already registered" }
    ]);
  }
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: "patient",
    // Enforced server-side regardless of request payload
    accountStatus: "active",
    lastLoginAt: /* @__PURE__ */ new Date()
  });
  await PatientProfile.create({
    user: user._id,
    phone: input.phone || "",
    dateOfBirth: input.dateOfBirth || null,
    gender: input.gender || "prefer_not_to_say",
    address: input.address || ""
  });
  const token = signAccessToken(user);
  const safeUser = await buildSafeUserPayload(user);
  return { user: safeUser, token };
}
function verifyStaffAccessCode(providedCode) {
  const configuredCode = env.staffRegistrationCode;
  if (!configuredCode) {
    return true;
  }
  const expectedBuf = Buffer.from(configuredCode);
  const providedBuf = Buffer.from(providedCode || "");
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
async function registerStaffAccount(input) {
  if (!verifyStaffAccessCode(input.staffCode || "")) {
    throw new ApiError(
      403,
      env.staffRegistrationCode ? "Invalid clinic authorization code for staff registration" : "Staff self-registration is disabled in production. Please contact a clinic manager."
    );
  }
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, "An account with this email address already exists", [
      { field: "email", message: "Email address is already registered" }
    ]);
  }
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: input.role,
    accountStatus: "active",
    lastLoginAt: /* @__PURE__ */ new Date()
  });
  if (input.role === "doctor") {
    await DoctorProfile.create({
      user: user._id,
      specialty: input.specialty,
      qualifications: input.qualifications,
      yearsOfExperience: input.yearsOfExperience ?? 5,
      consultationDurationMinutes: 30,
      availabilityStatus: "available",
      accountStatus: "active"
    });
  }
  const token = signAccessToken(user);
  const safeUser = await buildSafeUserPayload(user);
  return { user: safeUser, token };
}
async function loginUser(input) {
  const user = await User.findOne({ email: input.email }).select("+passwordHash");
  if (!user) {
    throw new ApiError(401, "Invalid email address or password");
  }
  if (user.accountStatus !== "active") {
    throw new ApiError(
      403,
      "Your account is currently inactive. Please contact Teranga Hospital administration."
    );
  }
  const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email address or password");
  }
  if (input.expectedRole && user.role !== input.expectedRole) {
    throw new ApiError(
      403,
      `This account is registered under the ${user.role} portal, not ${input.expectedRole}. Switch the role selector to ${user.role} to sign in.`
    );
  }
  user.lastLoginAt = /* @__PURE__ */ new Date();
  await user.save();
  const token = signAccessToken(user);
  const safeUser = await buildSafeUserPayload(user);
  return { user: safeUser, token };
}
async function getUserProfileById(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return buildSafeUserPayload(user);
}
async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || user.accountStatus !== "active") {
    return { resetRequested: true };
  }
  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();
  return {
    resetRequested: true,
    ...env.isProd ? {} : { devResetToken: rawToken }
  };
}
async function resetUserPassword(input) {
  const tokenHash = crypto.createHash("sha256").update(input.token).digest("hex");
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: /* @__PURE__ */ new Date() }
  }).select("+resetPasswordTokenHash +resetPasswordExpiresAt");
  if (!user) {
    throw new ApiError(400, "Password reset link is invalid or has expired");
  }
  user.passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpiresAt = null;
  await user.save();
}
export {
  getUserProfileById,
  loginUser,
  registerPatient,
  registerStaffAccount,
  requestPasswordReset,
  resetUserPassword
};
