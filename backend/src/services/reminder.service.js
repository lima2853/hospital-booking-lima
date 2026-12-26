import { Appointment } from "../models/Appointment.model.js";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";
import { getEmailProviderMode } from "./email.service.js";
import { createNotification } from "./notification.service.js";

let schedulerTimer = null;
let isRunningCycle = false;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatLocalDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTimeUntil(hoursUntil) {
  const totalMinutes = Math.max(1, Math.round(hoursUntil * 60));
  if (totalMinutes < 60) {
    return `${totalMinutes} minute${totalMinutes === 1 ? "" : "s"}`;
  }
  const hours = Math.round(totalMinutes / 60);
  if (hours === 1) return "1 hour";
  if (hours < 24) return `${hours} hours`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}

function buildReminderEmailHtml({
  recipientName,
  role,
  counterpartName,
  specialty,
  bookingReference,
  appointmentDate,
  startTime,
  endTime,
  reason,
  timeUntilLabel
}) {
  const heading = role === "doctor"
    ? "Upcoming Consultation Reminder"
    : "Upcoming Appointment Reminder";
  const intro = role === "doctor"
    ? `This is a reminder that your approved outpatient consultation with <strong>${escapeHtml(counterpartName)}</strong> is coming up in approximately <strong>${escapeHtml(timeUntilLabel)}</strong>.`
    : `This is a friendly reminder that your approved appointment with <strong>${escapeHtml(counterpartName)}</strong> (${escapeHtml(specialty)}) is coming up in approximately <strong>${escapeHtml(timeUntilLabel)}</strong>.`;
  const counterpartLabel = role === "doctor" ? "Patient" : "Doctor";
  const footerNote = role === "doctor"
    ? "Please sign in to your Teranga Hospital Doctor Workspace to review the schedule or update the appointment status after the consultation."
    : "Please arrive 15 minutes before your scheduled slot and bring your booking reference. If you need to cancel or reschedule, please do so through your Patient Portal in line with clinic policy.";
  const reasonRow = reason
    ? `<tr>
        <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;">Visit Reason</td>
        <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#0f172a;font-size:13px;">${escapeHtml(reason)}</td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>${escapeHtml(heading)}</title></head>
<body style="margin:0;padding:24px;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="background:#0f766e;padding:20px 24px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.85;">Teranga Hospital</div>
        <h1 style="margin:6px 0 0;font-size:20px;font-weight:700;">${escapeHtml(heading)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <p style="margin:0 0 12px;font-size:15px;">Hello ${escapeHtml(recipientName)},</p>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.55;color:#334155;">${intro}</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:separate;overflow:hidden;margin-bottom:20px;">
          <tr>
            <td style="padding:8px 12px;color:#475569;font-size:13px;font-weight:600;width:38%;">Booking Reference</td>
            <td style="padding:8px 12px;color:#0f172a;font-size:13px;font-weight:700;">${escapeHtml(bookingReference)}</td>
          </tr>
          <tr>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;">${escapeHtml(counterpartLabel)}</td>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#0f172a;font-size:13px;">${escapeHtml(counterpartName)}</td>
          </tr>
          <tr>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;">Department</td>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#0f172a;font-size:13px;">${escapeHtml(specialty)}</td>
          </tr>
          <tr>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;">Date</td>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#0f172a;font-size:13px;">${escapeHtml(appointmentDate)}</td>
          </tr>
          <tr>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;">Time</td>
            <td style="padding:8px 12px;border-top:1px solid #e2e8f0;color:#0f172a;font-size:13px;">${escapeHtml(startTime)} – ${escapeHtml(endTime)}</td>
          </tr>
          ${reasonRow}
        </table>
        <p style="margin:0;font-size:13px;line-height:1.5;color:#475569;">${escapeHtml(footerNote)}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
        Teranga Hospital Outpatient Appointment Scheduling System
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendUpcomingAppointmentReminders(options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const windowHours = Number.isFinite(options.windowHours) && options.windowHours > 0
    ? options.windowHours
    : env.reminderWindowHours;

  const minDateStr = formatLocalDate(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  const maxDateStr = formatLocalDate(new Date(now.getTime() + (windowHours + 24) * 60 * 60 * 1000));

  const candidates = await Appointment.find({
    status: "Approved",
    reminderSentAt: null,
    appointmentDate: { $gte: minDateStr, $lte: maxDateStr }
  })
    .populate({ path: "patient", select: "name email" })
    .populate({
      path: "doctor",
      select: "specialty user",
      populate: { path: "user", select: "name email" }
    })
    .lean();

  const appointmentIds = [];
  let notificationsSent = 0;
  let emailsAttempted = 0;
  let emailsDelivered = 0;

  for (const appt of candidates) {
    const slotDateTime = new Date(`${appt.appointmentDate}T${appt.startTime}:00`);
    if (Number.isNaN(slotDateTime.getTime())) continue;

    const hoursUntil = (slotDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursUntil <= 0 || hoursUntil > windowHours) continue;

    // Atomically mark reminderSentAt before sending so concurrent runs never duplicate emails.
    const claimed = await Appointment.findOneAndUpdate(
      { _id: appt._id, status: "Approved", reminderSentAt: null },
      { $set: { reminderSentAt: now } },
      { new: true }
    );
    if (!claimed) continue;

    const timeUntilLabel = formatTimeUntil(hoursUntil);
    const patientUser = appt.patient && typeof appt.patient === "object" ? appt.patient : null;
    const doctorProfile = appt.doctor && typeof appt.doctor === "object" ? appt.doctor : null;
    const doctorUser = doctorProfile?.user && typeof doctorProfile.user === "object" ? doctorProfile.user : null;

    const patientName = patientUser?.name || "Patient";
    const doctorName = doctorUser?.name || "Assigned Doctor";
    const specialty = doctorProfile?.specialty || "General Outpatient";
    const bookingRef = appt.bookingReference;

    const tasks = [];

    if (patientUser?._id) {
      const patientTitle = `Reminder: Appointment on ${appt.appointmentDate} (${bookingRef})`;
      const patientMessage = `Your approved appointment with ${doctorName} (${specialty}) is scheduled in about ${timeUntilLabel} on ${appt.appointmentDate} from ${appt.startTime} to ${appt.endTime}. Ref: ${bookingRef}.`;
      const patientHtml = buildReminderEmailHtml({
        recipientName: patientName,
        role: "patient",
        counterpartName: doctorName,
        specialty,
        bookingReference: bookingRef,
        appointmentDate: appt.appointmentDate,
        startTime: appt.startTime,
        endTime: appt.endTime,
        reason: appt.reason || "",
        timeUntilLabel
      });
      tasks.push(
        createNotification({
          recipientId: patientUser._id,
          type: "appointment_reminder",
          title: patientTitle,
          message: patientMessage,
          relatedAppointmentId: appt._id,
          emailSubject: `[Teranga Hospital] Reminder: Upcoming appointment (${bookingRef})`,
          emailText: `Hello ${patientName},\n\n${patientMessage}\n\nPlease arrive 15 minutes before your scheduled slot.\n\nTeranga Hospital`,
          html: patientHtml,
          awaitEmail: true
        })
      );
    }

    if (doctorUser?._id) {
      const doctorTitle = `Reminder: Consultation on ${appt.appointmentDate} (${bookingRef})`;
      const doctorMessage = `Your approved consultation with ${patientName} (${specialty}) is scheduled in about ${timeUntilLabel} on ${appt.appointmentDate} from ${appt.startTime} to ${appt.endTime}. Ref: ${bookingRef}.`;
      const doctorHtml = buildReminderEmailHtml({
        recipientName: doctorName,
        role: "doctor",
        counterpartName: patientName,
        specialty,
        bookingReference: bookingRef,
        appointmentDate: appt.appointmentDate,
        startTime: appt.startTime,
        endTime: appt.endTime,
        reason: appt.reason || "",
        timeUntilLabel
      });
      tasks.push(
        createNotification({
          recipientId: doctorUser._id,
          type: "appointment_reminder",
          title: doctorTitle,
          message: doctorMessage,
          relatedAppointmentId: appt._id,
          emailSubject: `[Teranga Hospital] Reminder: Upcoming consultation (${bookingRef})`,
          emailText: `Hello ${doctorName},\n\n${doctorMessage}\n\nPlease sign in to your Doctor Workspace to review the schedule.\n\nTeranga Hospital`,
          html: doctorHtml,
          awaitEmail: true
        })
      );
    }

    if (tasks.length === 0) {
      await Appointment.updateOne({ _id: appt._id }, { $set: { reminderSentAt: null } });
      continue;
    }

    try {
      const results = await Promise.all(tasks);
      appointmentIds.push(appt._id.toString());
      notificationsSent += results.length;
      for (const res of results) {
        if (res?.emailResult) {
          emailsAttempted += 1;
          if (res.emailResult.delivered) {
            emailsDelivered += 1;
          }
        }
      }
    } catch (error) {
      // Release lock so the next scheduler tick can retry if notification creation failed.
      await Appointment.updateOne({ _id: appt._id }, { $set: { reminderSentAt: null } });
      logger.error("Failed to dispatch appointment reminder", {
        appointmentId: appt._id.toString(),
        bookingReference: bookingRef,
        message: error instanceof Error ? error.message : String(error)
      });
    }
  }

  return {
    checked: candidates.length,
    sentCount: appointmentIds.length,
    notificationsSent,
    emailsAttempted,
    emailsDelivered,
    windowHours,
    appointmentIds,
    emailProvider: getEmailProviderMode()
  };
}

async function runScheduledReminderTick() {
  if (isRunningCycle) return;
  isRunningCycle = true;
  try {
    const result = await sendUpcomingAppointmentReminders();
    if (result.sentCount > 0) {
      logger.info("Upcoming appointment reminders processed", {
        sentCount: result.sentCount,
        notificationsSent: result.notificationsSent,
        emailsAttempted: result.emailsAttempted,
        emailProvider: result.emailProvider
      });
    }
  } catch (error) {
    logger.error("Appointment reminder scheduler tick failed", {
      message: error instanceof Error ? error.message : String(error)
    });
  } finally {
    isRunningCycle = false;
  }
}

function startReminderScheduler() {
  if (schedulerTimer || env.isTest || !env.enableReminderScheduler) {
    return;
  }
  const intervalMs = env.reminderIntervalMinutes * 60 * 1000;
  logger.info("Appointment reminder scheduler started", {
    windowHours: env.reminderWindowHours,
    intervalMinutes: env.reminderIntervalMinutes,
    emailProvider: getEmailProviderMode()
  });

  // Trigger an initial check shortly after startup, then repeat on interval.
  void runScheduledReminderTick();
  schedulerTimer = setInterval(() => {
    void runScheduledReminderTick();
  }, intervalMs);

  if (typeof schedulerTimer.unref === "function") {
    schedulerTimer.unref();
  }
}

function stopReminderScheduler() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
}

export {
  buildReminderEmailHtml,
  sendUpcomingAppointmentReminders,
  startReminderScheduler,
  stopReminderScheduler
};
