import { z } from "zod";
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const breakPeriodSchema = z.object({
  startTime: z.string().regex(timeRegex, "Break start time must be HH:mm"),
  endTime: z.string().regex(timeRegex, "Break end time must be HH:mm")
});
const scheduleDayInputSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(timeRegex, "Start time must be HH:mm"),
  endTime: z.string().regex(timeRegex, "End time must be HH:mm"),
  breakPeriods: z.array(breakPeriodSchema).max(4).optional().default([]),
  appointmentDurationMinutes: z.number().int().min(10).max(120),
  maxAppointmentsPerDay: z.number().int().min(1).max(60).nullable().optional(),
  isActive: z.boolean().default(true)
});
const upsertDoctorScheduleSchema = z.object({
  schedules: z.array(scheduleDayInputSchema).min(1).max(7)
});
const availableSlotsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
});
export {
  availableSlotsQuerySchema,
  breakPeriodSchema,
  scheduleDayInputSchema,
  upsertDoctorScheduleSchema
};
