import { z } from "zod";
import { PATIENT_GENDERS } from "../models/PatientProfile.model.js";
import { USER_ROLES } from "../models/User.model.js";
const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100, "Full name cannot exceed 100 characters"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password cannot exceed 72 characters").regex(/[A-Z]/, "Password must include at least one uppercase letter").regex(/[a-z]/, "Password must include at least one lowercase letter").regex(/\d/, "Password must include at least one number"),
  phone: z.string().trim().max(30, "Phone number cannot exceed 30 characters").optional().default(""),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date of birth must be in YYYY-MM-DD format").optional().nullable(),
  gender: z.enum(PATIENT_GENDERS).optional().default("prefer_not_to_say"),
  address: z.string().trim().max(250, "Address cannot exceed 250 characters").optional().default("")
});
const registerStaffSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100, "Full name cannot exceed 100 characters"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password cannot exceed 72 characters").regex(/[A-Z]/, "Password must include at least one uppercase letter").regex(/[a-z]/, "Password must include at least one lowercase letter").regex(/\d/, "Password must include at least one number"),
  role: z.enum(["doctor", "manager"]),
  specialty: z.string().trim().max(100).optional().default(""),
  qualifications: z.string().trim().max(200).optional().default(""),
  yearsOfExperience: z.coerce.number().min(0).max(70).optional().default(5),
  staffCode: z.string().trim().max(100).optional().default("")
}).superRefine((data, ctx) => {
  if (data.role === "doctor") {
    if (!data.specialty || data.specialty.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["specialty"],
        message: "Specialty is required for doctor accounts"
      });
    }
    if (!data.qualifications || data.qualifications.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qualifications"],
        message: "Qualifications are required for doctor accounts"
      });
    }
  }
});
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  expectedRole: z.enum(USER_ROLES).optional()
});
const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address")
});
const resetPasswordSchema = z.object({
  token: z.string().min(16, "Invalid or missing reset token"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password cannot exceed 72 characters").regex(/[A-Z]/, "Password must include at least one uppercase letter").regex(/[a-z]/, "Password must include at least one lowercase letter").regex(/\d/, "Password must include at least one number")
});
export {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  registerStaffSchema,
  resetPasswordSchema
};
