import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const breakPeriodSchema = z.object({
  startTime: z.string().regex(timeRegex, 'Break start time must be HH:mm'),
  endTime: z.string().regex(timeRegex, 'Break end time must be HH:mm'),
});

export const scheduleDayInputSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(timeRegex, 'Start time must be HH:mm'),
  endTime: z.string().regex(timeRegex, 'End time must be HH:mm'),
  breakPeriods: z.array(breakPeriodSchema).max(4).optional().default([]),
  appointmentDurationMinutes: z.number().int().min(10).max(120),
  maxAppointmentsPerDay: z.number().int().min(1).max(60).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const upsertDoctorScheduleSchema = z.object({
  schedules: z.array(scheduleDayInputSchema).min(1).max(7),
});

export const availableSlotsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
});

export type ScheduleDayInput = z.infer<typeof scheduleDayInputSchema>;
export type UpsertDoctorScheduleInput = z.infer<typeof upsertDoctorScheduleSchema>;
