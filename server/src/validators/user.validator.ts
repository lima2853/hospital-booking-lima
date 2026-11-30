import { z } from 'zod';
import { PATIENT_GENDERS } from '../models/PatientProfile.model.ts';
import { DOCTOR_AVAILABILITY_STATUSES } from '../models/DoctorProfile.model.ts';
import { ACCOUNT_STATUSES } from '../models/User.model.ts';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
  // Patient fields
  phone: z.string().trim().max(30).optional(),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD')
    .nullable()
    .optional(),
  gender: z.enum(PATIENT_GENDERS).optional(),
  address: z.string().trim().max(250).optional(),
  // Doctor fields
  bio: z.string().trim().max(1000).optional(),
  qualifications: z.string().trim().min(2).max(200).optional(),
  yearsOfExperience: z.coerce.number().min(0).max(70).optional(),
  availabilityStatus: z.enum(DOCTOR_AVAILABILITY_STATUSES).optional(),
});

export const createDoctorSchema = z.object({
  name: z.string().trim().min(2, 'Doctor name is required').max(100),
  email: z.string().trim().toLowerCase().email('Valid email is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Z]/, 'Must include an uppercase letter')
    .regex(/[a-z]/, 'Must include a lowercase letter')
    .regex(/\d/, 'Must include a number'),
  specialty: z.string().trim().min(2, 'Specialty is required').max(100),
  qualifications: z.string().trim().min(2, 'Qualifications are required').max(200),
  yearsOfExperience: z.coerce.number().min(0).max(70).default(5),
  consultationDurationMinutes: z.coerce.number().min(10).max(120).default(30),
  bio: z.string().trim().max(1000).optional().default(''),
  avatarUrl: z.string().trim().max(400).optional().default(''),
});

export const updateDoctorByManagerSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  specialty: z.string().trim().min(2).max(100).optional(),
  qualifications: z.string().trim().min(2).max(200).optional(),
  yearsOfExperience: z.coerce.number().min(0).max(70).optional(),
  consultationDurationMinutes: z.coerce.number().min(10).max(120).optional(),
  bio: z.string().trim().max(1000).optional(),
  availabilityStatus: z.enum(DOCTOR_AVAILABILITY_STATUSES).optional(),
  accountStatus: z.enum(ACCOUNT_STATUSES).optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorByManagerInput = z.infer<typeof updateDoctorByManagerSchema>;
