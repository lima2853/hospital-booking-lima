import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { connectDatabase, disconnectDatabase } from '../config/db.ts';
import { attachApiErrorHandler, createApiApp } from '../app.ts';
import { User } from '../models/User.model.ts';
import { PatientProfile } from '../models/PatientProfile.model.ts';
import { DoctorProfile } from '../models/DoctorProfile.model.ts';
import { DoctorSchedule } from '../models/DoctorSchedule.model.ts';
import { Appointment } from '../models/Appointment.model.ts';
import { Notification } from '../models/Notification.model.ts';
import { seedDatabase } from '../seed/seedData.ts';

const app = createApiApp();
attachApiErrorHandler(app);

const CSRF_HEADER = 'X-Requested-With';
const CSRF_VALUE = 'XMLHttpRequest';

function getFutureWeekdayIso(daysAhead = 7): string {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  while (date.getDay() === 0 || date.getDay() === 6) {
    date.setDate(date.getDate() + 1);
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

describe('End-to-End Clinic Scheduling, Booking Workflow, RBAC & Reports', () => {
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
      User.deleteMany({}),
    ]);
    await seedDatabase({ reset: true });
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  it('enforces RBAC across patient, doctor, and manager routes', async () => {
    const patientAgent = request.agent(app);
    await patientAgent.post('/api/v1/auth/login').send({
      email: 'patient@oakhaven.med',
      password: 'DemoUser123!',
      expectedRole: 'patient',
    });

    const mgrPatientsRes = await patientAgent.get('/api/v1/users/patients');
    expect(mgrPatientsRes.status).toBe(403);

    const reportRes = await patientAgent.get('/api/v1/reports/appointments');
    expect(reportRes.status).toBe(403);

    const docAgent = request.agent(app);
    await docAgent.post('/api/v1/auth/login').send({
      email: 'dr.jenkins@oakhaven.med',
      password: 'DemoUser123!',
      expectedRole: 'doctor',
    });

    const otherDoctor = await DoctorProfile.findOne({ specialty: 'Pediatrics' }).lean();
    expect(otherDoctor).not.toBeNull();

    const editOtherSchedule = await docAgent
      .put(`/api/v1/schedules/doctor/${otherDoctor!._id.toString()}`)
      .set(CSRF_HEADER, CSRF_VALUE)
      .send({
        schedules: [
          {
            dayOfWeek: 1,
            startTime: '09:00',
            endTime: '17:00',
            breakPeriods: [],
            appointmentDurationMinutes: 30,
            isActive: true,
          },
        ],
      });
    expect(editOtherSchedule.status).toBe(403);
  });

  it('computes available slots excluding break windows and booked slots, and rejects double bookings with 409', async () => {
    const patientAgent = request.agent(app);
    await patientAgent.post('/api/v1/auth/login').send({
      email: 'patient@oakhaven.med',
      password: 'DemoUser123!',
      expectedRole: 'patient',
    });

    const cardiologist = await DoctorProfile.findOne({ specialty: 'Cardiology' }).lean();
    expect(cardiologist).not.toBeNull();
    const doctorId = cardiologist!._id.toString();

    const managerAgent = request.agent(app);
    await managerAgent.post('/api/v1/auth/login').send({
      email: 'manager@oakhaven.med',
      password: 'DemoUser123!',
      expectedRole: 'manager',
    });

    const targetDate = getFutureWeekdayIso(10);
    const [y, m, d] = targetDate.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

    // Configure clean predictable schedule with a lunch break 12:00-13:00
    const schedRes = await managerAgent
      .put(`/api/v1/schedules/doctor/${doctorId}`)
      .set(CSRF_HEADER, CSRF_VALUE)
      .send({
        schedules: [
          {
            dayOfWeek: dow,
            startTime: '09:00',
            endTime: '14:00',
            breakPeriods: [{ startTime: '12:00', endTime: '13:00' }],
            appointmentDurationMinutes: 60,
            isActive: true,
          },
        ],
      });
    expect(schedRes.status).toBe(200);

    const slotsBefore = await request(app).get(
      `/api/v1/doctors/${doctorId}/available-slots?date=${targetDate}`
    );
    expect(slotsBefore.status).toBe(200);
    const startTimes = slotsBefore.body.data.slots.map(
      (s: { startTime: string }) => s.startTime
    );
    expect(startTimes).toEqual(['09:00', '10:00', '11:00', '13:00']);

    const bookingRes = await patientAgent
      .post('/api/v1/appointments')
      .set(CSRF_HEADER, CSRF_VALUE)
      .send({
        doctorId,
        appointmentDate: targetDate,
        startTime: '10:00',
        reason: 'Annual cardiac checkup',
      });
    expect(bookingRes.status).toBe(201);
    expect(bookingRes.body.data.appointment.bookingReference).toMatch(
      /^MED-\d{4}-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/
    );
    expect(bookingRes.body.data.appointment.status).toBe('Pending');

    // Second booking attempt on identical slot returns 409 conflict
    const conflictRes = await patientAgent
      .post('/api/v1/appointments')
      .set(CSRF_HEADER, CSRF_VALUE)
      .send({
        doctorId,
        appointmentDate: targetDate,
        startTime: '10:00',
        reason: 'Duplicate slot test',
      });
    expect(conflictRes.status).toBe(409);

    // Available slots no longer contain 10:00
    const slotsAfter = await request(app).get(
      `/api/v1/doctors/${doctorId}/available-slots?date=${targetDate}`
    );
    expect(
      slotsAfter.body.data.slots.map((s: { startTime: string }) => s.startTime)
    ).toEqual(['09:00', '11:00', '13:00']);
  });

  it('enforces valid 6-state transitions, reference verification, notifications, and CSV reporting', async () => {
    const patientAgent = request.agent(app);
    await patientAgent.post('/api/v1/auth/login').send({
      email: 'patient@oakhaven.med',
      password: 'DemoUser123!',
      expectedRole: 'patient',
    });

    const docAgent = request.agent(app);
    await docAgent.post('/api/v1/auth/login').send({
      email: 'dr.jenkins@oakhaven.med',
      password: 'DemoUser123!',
      expectedRole: 'doctor',
    });

    const managerAgent = request.agent(app);
    await managerAgent.post('/api/v1/auth/login').send({
      email: 'manager@oakhaven.med',
      password: 'DemoUser123!',
      expectedRole: 'manager',
    });

    const cardiologist = await DoctorProfile.findOne({ specialty: 'Cardiology' }).lean();
    const doctorId = cardiologist!._id.toString();
    const targetDate = getFutureWeekdayIso(14);
    const [y, m, d] = targetDate.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

    await managerAgent
      .put(`/api/v1/schedules/doctor/${doctorId}`)
      .set(CSRF_HEADER, CSRF_VALUE)
      .send({
        schedules: [
          {
            dayOfWeek: dow,
            startTime: '09:00',
            endTime: '12:00',
            breakPeriods: [],
            appointmentDurationMinutes: 30,
            isActive: true,
          },
        ],
      });

    const bookRes = await patientAgent
      .post('/api/v1/appointments')
      .set(CSRF_HEADER, CSRF_VALUE)
      .send({
        doctorId,
        appointmentDate: targetDate,
        startTime: '09:30',
        reason: 'Follow-up ECG review',
      });
    expect(bookRes.status).toBe(201);
    const apptId = bookRes.body.data.appointment._id;
    const ref = bookRes.body.data.appointment.bookingReference;

    // Cannot complete while Pending
    const invalidComplete = await docAgent
      .patch(`/api/v1/appointments/${apptId}/complete`)
      .set(CSRF_HEADER, CSRF_VALUE);
    expect(invalidComplete.status).toBe(400);

    // Doctor verifies by booking reference
    const verifyRes = await docAgent.get(`/api/v1/appointments/verify/${ref}`);
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.appointment.bookingReference).toBe(ref);

    // Doctor approves then completes
    const approveRes = await docAgent
      .patch(`/api/v1/appointments/${apptId}/approve`)
      .set(CSRF_HEADER, CSRF_VALUE)
      .send({});
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.appointment.status).toBe('Approved');

    const completeRes = await docAgent
      .patch(`/api/v1/appointments/${apptId}/complete`)
      .set(CSRF_HEADER, CSRF_VALUE);
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.appointment.status).toBe('Completed');

    // Notifications created for patient and can be marked read
    const notifRes = await patientAgent.get('/api/v1/notifications');
    expect(notifRes.status).toBe(200);
    expect(notifRes.body.data.unreadCount).toBeGreaterThanOrEqual(2);

    const markAllRes = await patientAgent
      .patch('/api/v1/notifications/read-all')
      .set(CSRF_HEADER, CSRF_VALUE);
    expect(markAllRes.status).toBe(200);

    const notifAfter = await patientAgent.get('/api/v1/notifications');
    expect(notifAfter.body.data.unreadCount).toBe(0);

    // Manager operational report & CSV export
    const reportRes = await managerAgent.get('/api/v1/reports/appointments');
    expect(reportRes.status).toBe(200);
    expect(reportRes.body.data.summary.total).toBeGreaterThanOrEqual(1);

    const csvRes = await managerAgent.get('/api/v1/reports/appointments/export');
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Booking Reference');
    expect(csvRes.text).toContain(ref);
  });
});
