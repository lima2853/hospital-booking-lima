import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const createAppointmentSchema = z.object({
  doctorId: z.string().min(12, 'Valid doctor selection is required'),
  appointmentDate: z.string().regex(dateRegex, 'Appointment date must be YYYY-MM-DD'),
  startTime: z.string().regex(timeRegex, 'Start time must be HH:mm'),
  reason: z.string().trim().max(400, 'Reason cannot exceed 400 characters').optional().default(''),
});

export const rejectAppointmentSchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .max(300, 'Rejection reason cannot exceed 300 characters')
    .optional()
    .default(''),
});

export const cancelAppointmentSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(300, 'Cancellation reason cannot exceed 300 characters')
    .optional()
    .default(''),
});

export const approveAppointmentSchema = z.object({
  note: z.string().trim().max(300).optional().default(''),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type RejectAppointmentInput = z.infer<typeof rejectAppointmentSchema>;
export type CancelAppointmentInput = z.infer<typeof cancelAppointmentSchema>;
