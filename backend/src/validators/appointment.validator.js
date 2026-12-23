import { z } from "zod";
const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const createAppointmentSchema = z.object({
  doctorId: z.string().min(12, "Valid doctor selection is required"),
  appointmentDate: z.string().regex(dateRegex, "Appointment date must be YYYY-MM-DD"),
  startTime: z.string().regex(timeRegex, "Start time must be HH:mm"),
  reason: z.string().trim().max(400, "Reason cannot exceed 400 characters").optional().default("")
});
const rejectAppointmentSchema = z.object({
  rejectionReason: z.string().trim().max(300, "Rejection reason cannot exceed 300 characters").optional().default("")
});
const cancelAppointmentSchema = z.object({
  reason: z.string().trim().max(300, "Cancellation reason cannot exceed 300 characters").optional().default("")
});
const approveAppointmentSchema = z.object({
  note: z.string().trim().max(300).optional().default("")
});
export {
  approveAppointmentSchema,
  cancelAppointmentSchema,
  createAppointmentSchema,
  rejectAppointmentSchema
};
