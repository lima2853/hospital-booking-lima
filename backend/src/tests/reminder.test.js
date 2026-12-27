import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { attachApiErrorHandler, createApiApp } from "../app.js";
import { User } from "../models/User.model.js";
import { PatientProfile } from "../models/PatientProfile.model.js";
import { DoctorProfile } from "../models/DoctorProfile.model.js";
import { DoctorSchedule } from "../models/DoctorSchedule.model.js";
import { Appointment } from "../models/Appointment.model.js";
import { Notification } from "../models/Notification.model.js";
import { seedDatabase } from "../seed/seedData.js";
import { getRecentDevEmails } from "../services/email.service.js";
import { sendUpcomingAppointmentReminders } from "../services/reminder.service.js";

const app = createApiApp();
attachApiErrorHandler(app);
const CSRF_HEADER = "X-Requested-With";
const CSRF_VALUE = "XMLHttpRequest";

function formatLocalDateTimeParts(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return {
    dateStr: `${y}-${m}-${d}`,
    startTime: `${hh}:${mm}`
  };
}

describe("Upcoming Appointment Email & In-App Reminders", () => {
  beforeAll(async () => {
    await connectDatabase();
  });

  beforeEach(async () => {
    await Promise.all([
      Notification.deleteMany({}),
      Appointment.deleteMany({}),
      DoctorSchedule.deleteMany({}),
      DoctorProfile.deleteMany({}),
      PatientProfile.deleteMany({}),
      User.deleteMany({})
    ]);
    await seedDatabase({ reset: true });
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it("restricts manual reminder trigger endpoint to clinic managers", async () => {
    const unauthRes = await request(app)
      .post("/api/v1/notifications/send-reminders")
      .set(CSRF_HEADER, CSRF_VALUE);
    expect(unauthRes.status).toBe(401);

    const patientAgent = request.agent(app);
    await patientAgent.post("/api/v1/auth/login").send({
      email: "patient@teranga.med",
      password: "DemoUser123!",
      expectedRole: "patient"
    });
    const patientRes = await patientAgent
      .post("/api/v1/notifications/send-reminders")
      .set(CSRF_HEADER, CSRF_VALUE);
    expect(patientRes.status).toBe(403);

    const doctorAgent = request.agent(app);
    await doctorAgent.post("/api/v1/auth/login").send({
      email: "dr.touray@teranga.med",
      password: "DemoUser123!",
      expectedRole: "doctor"
    });
    const doctorRes = await doctorAgent
      .post("/api/v1/notifications/send-reminders")
      .set(CSRF_HEADER, CSRF_VALUE);
    expect(doctorRes.status).toBe(403);
  });

  it("notifies both patient and doctor once for approved upcoming appointments and escapes HTML content", async () => {
    const patientUser = await User.findOne({ email: "patient@teranga.med" }).lean();
    const doctorUser = await User.findOne({ email: "dr.touray@teranga.med" }).lean();
    const doctorProfile = await DoctorProfile.findOne({ user: doctorUser._id }).lean();

    expect(patientUser).not.toBeNull();
    expect(doctorProfile).not.toBeNull();

    // Base clock set to 08:00 local time so relative offsets never cross awkward minute rounding.
    const now = new Date();
    now.setHours(8, 0, 0, 0);

    const inThreeHours = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const inThreeHoursEnd = new Date(inThreeHours.getTime() + 30 * 60 * 1000);
    const inFourHours = new Date(now.getTime() + 4 * 60 * 60 * 1000);
    const inFiveDays = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    const upcoming = formatLocalDateTimeParts(inThreeHours);
    const upcomingEnd = formatLocalDateTimeParts(inThreeHoursEnd);
    const pendingParts = formatLocalDateTimeParts(inFourHours);
    const farParts = formatLocalDateTimeParts(inFiveDays);
    const pastParts = formatLocalDateTimeParts(twoHoursAgo);

    const createdUpcoming = await Appointment.create({
      bookingReference: "MED-2026-RMDR01",
      patient: patientUser._id,
      doctor: doctorProfile._id,
      appointmentDate: upcoming.dateStr,
      startTime: upcoming.startTime,
      endTime: upcomingEnd.startTime,
      status: "Approved",
      reason: "Follow-up <script>alert(1)</script> check",
      statusHistory: [
        { status: "Pending", changedBy: patientUser._id, changedByRole: "patient", note: "Booked" },
        { status: "Approved", changedBy: doctorUser._id, changedByRole: "doctor", note: "Approved" }
      ]
    });

    await Appointment.create({
      bookingReference: "MED-2026-PEND02",
      patient: patientUser._id,
      doctor: doctorProfile._id,
      appointmentDate: pendingParts.dateStr,
      startTime: pendingParts.startTime,
      endTime: "12:30",
      status: "Pending",
      reason: "Not approved yet",
      statusHistory: [
        { status: "Pending", changedBy: patientUser._id, changedByRole: "patient", note: "Booked" }
      ]
    });

    await Appointment.create({
      bookingReference: "MED-2026-FARS03",
      patient: patientUser._id,
      doctor: doctorProfile._id,
      appointmentDate: farParts.dateStr,
      startTime: farParts.startTime,
      endTime: "08:30",
      status: "Approved",
      reason: "Future visit",
      statusHistory: [
        { status: "Pending", changedBy: patientUser._id, changedByRole: "patient", note: "Booked" },
        { status: "Approved", changedBy: doctorUser._id, changedByRole: "doctor", note: "Approved" }
      ]
    });

    await Appointment.create({
      bookingReference: "MED-2026-PAST04",
      patient: patientUser._id,
      doctor: doctorProfile._id,
      appointmentDate: pastParts.dateStr,
      startTime: pastParts.startTime,
      endTime: "06:30",
      status: "Approved",
      reason: "Already passed",
      statusHistory: [
        { status: "Pending", changedBy: patientUser._id, changedByRole: "patient", note: "Booked" },
        { status: "Approved", changedBy: doctorUser._id, changedByRole: "doctor", note: "Approved" }
      ]
    });

    const firstRun = await sendUpcomingAppointmentReminders({ now, windowHours: 24 });
    expect(firstRun.sentCount).toBe(1);
    expect(firstRun.notificationsSent).toBe(2);
    expect(firstRun.emailsAttempted).toBe(2);
    expect(firstRun.appointmentIds).toEqual([createdUpcoming._id.toString()]);

    const [patientNotifs, doctorNotifs] = await Promise.all([
      Notification.find({ recipient: patientUser._id, type: "appointment_reminder" }).lean(),
      Notification.find({ recipient: doctorUser._id, type: "appointment_reminder" }).lean()
    ]);
    expect(patientNotifs).toHaveLength(1);
    expect(doctorNotifs).toHaveLength(1);
    expect(patientNotifs[0].title).toContain("MED-2026-RMDR01");
    expect(doctorNotifs[0].title).toContain("MED-2026-RMDR01");

    const recentEmails = getRecentDevEmails().filter((mail) =>
      mail.subject.includes("MED-2026-RMDR01")
    );
    expect(recentEmails.map((m) => m.to).sort()).toEqual(
      [doctorUser.email, patientUser.email].sort()
    );
    for (const mail of recentEmails) {
      expect(mail.html).toBeTruthy();
      expect(mail.html).not.toContain("<script>");
      expect(mail.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    }

    const updatedUpcoming = await Appointment.findById(createdUpcoming._id).lean();
    expect(updatedUpcoming.reminderSentAt).not.toBeNull();

    // Second run must not send duplicate reminders for the same appointment.
    const secondRun = await sendUpcomingAppointmentReminders({ now, windowHours: 24 });
    expect(secondRun.sentCount).toBe(0);
    expect(secondRun.notificationsSent).toBe(0);
    expect(secondRun.emailsAttempted).toBe(0);
  });

  it("allows clinic manager to trigger reminders through the API endpoint", async () => {
    const patientUser = await User.findOne({ email: "patient@teranga.med" }).lean();
    const doctorUser = await User.findOne({ email: "dr.touray@teranga.med" }).lean();
    const doctorProfile = await DoctorProfile.findOne({ user: doctorUser._id }).lean();

    const soon = new Date(Date.now() + 2 * 60 * 60 * 1000);
    const soonEnd = new Date(soon.getTime() + 30 * 60 * 1000);
    const startParts = formatLocalDateTimeParts(soon);
    const endParts = formatLocalDateTimeParts(soonEnd);

    // Clear seeded appointments so the test count does not fluctuate with the current time of day.
    await Appointment.deleteMany({});
    await Notification.deleteMany({});

    await Appointment.create({
      bookingReference: "MED-2026-MGR005",
      patient: patientUser._id,
      doctor: doctorProfile._id,
      appointmentDate: startParts.dateStr,
      startTime: startParts.startTime,
      endTime: endParts.startTime,
      status: "Approved",
      reason: "Manager trigger test",
      statusHistory: [
        { status: "Pending", changedBy: patientUser._id, changedByRole: "patient", note: "Booked" },
        { status: "Approved", changedBy: doctorUser._id, changedByRole: "doctor", note: "Approved" }
      ]
    });

    const managerAgent = request.agent(app);
    await managerAgent.post("/api/v1/auth/login").send({
      email: "manager@teranga.med",
      password: "DemoUser123!",
      expectedRole: "manager"
    });

    const res = await managerAgent
      .post("/api/v1/notifications/send-reminders")
      .set(CSRF_HEADER, CSRF_VALUE);

    expect(res.status).toBe(200);
    expect(res.body.data.sentCount).toBe(1);
    expect(res.body.data.notificationsSent).toBe(2);
    expect(res.body.data.emailsAttempted).toBe(2);
  });
});
