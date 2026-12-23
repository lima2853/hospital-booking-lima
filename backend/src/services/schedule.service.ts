import { Appointment } from '../models/Appointment.model.ts';
import { DoctorProfile } from '../models/DoctorProfile.model.ts';
import { DoctorSchedule } from '../models/DoctorSchedule.model.ts';
import { ApiError } from '../utils/ApiError.ts';
import { createNotification } from './notification.service.ts';
import type { ScheduleDayInput } from '../validators/schedule.validator.ts';

export function timeToMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDayOfWeekFromDateString(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return utcDate.getUTCDay();
}

export interface ComputedSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

export async function listPublicDoctors(options: {
  search?: string;
  specialty?: string;
  availabilityStatus?: string;
}) {
  const filter: Record<string, unknown> = { accountStatus: 'active' };
  if (options.specialty?.trim() && options.specialty !== 'all') {
    filter.specialty = options.specialty.trim();
  }
  if (
    options.availabilityStatus === 'available' ||
    options.availabilityStatus === 'unavailable'
  ) {
    filter.availabilityStatus = options.availabilityStatus;
  }

  const doctors = await DoctorProfile.find(filter)
    .populate({ path: 'user', select: 'name email accountStatus' })
    .sort({ specialty: 1, yearsOfExperience: -1 })
    .lean();

  const searchLower = options.search?.trim().toLowerCase() || '';
  const visible = doctors.filter((doc) => {
    const userObj = doc.user as unknown as {
      name?: string;
      accountStatus?: string;
    } | null;
    if (!userObj || userObj.accountStatus !== 'active') return false;
    if (!searchLower) return true;
    return (
      (userObj.name || '').toLowerCase().includes(searchLower) ||
      doc.specialty.toLowerCase().includes(searchLower) ||
      doc.qualifications.toLowerCase().includes(searchLower)
    );
  });

  const doctorIds = visible.map((d) => d._id);
  const schedules = await DoctorSchedule.find({
    doctor: { $in: doctorIds },
    isActive: true,
  }).lean();

  const schedulesByDoctor = new Map<string, typeof schedules>();
  for (const s of schedules) {
    const key = s.doctor.toString();
    const list = schedulesByDoctor.get(key) || [];
    list.push(s);
    schedulesByDoctor.set(key, list);
  }

  return visible.map((doc) => {
    const userObj = doc.user as unknown as {
      _id: { toString(): string };
      name: string;
      email: string;
    };
    return {
      id: doc._id.toString(),
      userId: userObj._id.toString(),
      name: userObj.name,
      specialty: doc.specialty,
      qualifications: doc.qualifications,
      yearsOfExperience: doc.yearsOfExperience,
      bio: doc.bio,
      consultationDurationMinutes: doc.consultationDurationMinutes,
      availabilityStatus: doc.availabilityStatus,
      avatarUrl: doc.avatarUrl || '',
      workingDays: (schedulesByDoctor.get(doc._id.toString()) || [])
        .map((s) => s.dayOfWeek)
        .sort((a, b) => a - b),
    };
  });
}

export async function listDistinctSpecialties(): Promise<string[]> {
  const specialties = await DoctorProfile.distinct('specialty', {
    accountStatus: 'active',
  });
  return specialties.sort((a, b) => a.localeCompare(b));
}

export async function getDoctorDetailsById(doctorId: string) {
  const doctor = await DoctorProfile.findById(doctorId)
    .populate({ path: 'user', select: 'name email accountStatus' })
    .lean();

  if (!doctor) {
    throw new ApiError(404, 'Doctor not found');
  }

  const userObj = doctor.user as unknown as {
    _id: { toString(): string };
    name: string;
    email: string;
    accountStatus: string;
  };

  const schedules = await DoctorSchedule.find({ doctor: doctor._id })
    .sort({ dayOfWeek: 1 })
    .lean();

  return {
    id: doctor._id.toString(),
    userId: userObj?._id?.toString() || '',
    name: userObj?.name || 'Physician',
    specialty: doctor.specialty,
    qualifications: doctor.qualifications,
    yearsOfExperience: doctor.yearsOfExperience,
    bio: doctor.bio,
    consultationDurationMinutes: doctor.consultationDurationMinutes,
    availabilityStatus: doctor.availabilityStatus,
    accountStatus: doctor.accountStatus,
    avatarUrl: doctor.avatarUrl || '',
    schedules,
  };
}

export async function computeAvailableSlotsForDoctor(
  doctorId: string,
  dateStr: string,
  now: Date = new Date()
): Promise<{
  doctorId: string;
  date: string;
  dayOfWeek: number;
  slots: ComputedSlot[];
  reason?: string;
}> {
  const todayStr = getTodayDateString(now);
  if (dateStr < todayStr) {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek: getDayOfWeekFromDateString(dateStr),
      slots: [],
      reason: 'Cannot book appointments on past dates',
    };
  }

  const doctor = await DoctorProfile.findById(doctorId).lean();
  if (!doctor || doctor.accountStatus !== 'active') {
    throw new ApiError(404, 'Active doctor profile not found');
  }

  const dayOfWeek = getDayOfWeekFromDateString(dateStr);

  if (doctor.availabilityStatus !== 'available') {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek,
      slots: [],
      reason: 'Doctor is currently marked unavailable for new bookings',
    };
  }

  const schedule = await DoctorSchedule.findOne({
    doctor: doctor._id,
    dayOfWeek,
    isActive: true,
  }).lean();

  if (!schedule) {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek,
      slots: [],
      reason: 'Doctor does not hold clinic hours on this day',
    };
  }

  const existingBookings = await Appointment.find({
    doctor: doctor._id,
    appointmentDate: dateStr,
    status: { $in: ['Pending', 'Approved'] },
  })
    .select('startTime endTime')
    .lean();

  if (
    schedule.maxAppointmentsPerDay &&
    existingBookings.length >= schedule.maxAppointmentsPerDay
  ) {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek,
      slots: [],
      reason: 'Daily appointment limit reached for this clinic day',
    };
  }

  const bookedStartTimes = new Set(existingBookings.map((b) => b.startTime));
  const workStart = timeToMinutes(schedule.startTime);
  const workEnd = timeToMinutes(schedule.endTime);
  const duration = schedule.appointmentDurationMinutes;
  const currentMinutesNow =
    dateStr === todayStr ? now.getHours() * 60 + now.getMinutes() : -1;

  const breaks = (schedule.breakPeriods || []).map((b) => ({
    start: timeToMinutes(b.startTime),
    end: timeToMinutes(b.endTime),
  }));

  const slots: ComputedSlot[] = [];

  for (let cursor = workStart; cursor + duration <= workEnd; cursor += duration) {
    const slotEnd = cursor + duration;
    const startTime = minutesToTime(cursor);
    const endTime = minutesToTime(slotEnd);

    // Exclude slots in the past if today
    if (currentMinutesNow >= 0 && cursor <= currentMinutesNow) {
      continue;
    }

    // Exclude slots overlapping any break period
    const overlapsBreak = breaks.some(
      (br) => cursor < br.end && slotEnd > br.start
    );
    if (overlapsBreak) {
      continue;
    }

    // Exclude already reserved slots
    if (bookedStartTimes.has(startTime)) {
      continue;
    }

    slots.push({
      startTime,
      endTime,
      available: true,
    });
  }

  return {
    doctorId,
    date: dateStr,
    dayOfWeek,
    slots,
    ...(slots.length === 0 ? { reason: 'No open slots remain for this date' } : {}),
  };
}

export async function getDoctorScheduleByDoctorId(doctorId: string) {
  const doctor = await DoctorProfile.findById(doctorId).lean();
  if (!doctor) {
    throw new ApiError(404, 'Doctor profile not found');
  }
  return DoctorSchedule.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean();
}

export async function getOwnDoctorSchedule(userId: string) {
  const doctor = await DoctorProfile.findOne({ user: userId }).lean();
  if (!doctor) {
    throw new ApiError(404, 'Doctor profile not found for this account');
  }
  const schedules = await DoctorSchedule.find({ doctor: doctor._id })
    .sort({ dayOfWeek: 1 })
    .lean();
  return { doctorId: doctor._id.toString(), schedules };
}

function validateScheduleDay(day: ScheduleDayInput): void {
  const start = timeToMinutes(day.startTime);
  const end = timeToMinutes(day.endTime);

  if (day.isActive && start >= end) {
    throw new ApiError(
      400,
      `End time must be after start time for day ${day.dayOfWeek}`
    );
  }

  if (day.isActive && end - start < day.appointmentDurationMinutes) {
    throw new ApiError(
      400,
      `Working window on day ${day.dayOfWeek} is shorter than the appointment duration`
    );
  }

  for (const br of day.breakPeriods || []) {
    const bStart = timeToMinutes(br.startTime);
    const bEnd = timeToMinutes(br.endTime);
    if (bStart >= bEnd) {
      throw new ApiError(400, 'Break end time must be after break start time');
    }
    if (bStart < start || bEnd > end) {
      throw new ApiError(
        400,
        'Break periods must fall inside working hours'
      );
    }
  }
}

export async function upsertDoctorSchedules(
  doctorId: string,
  schedules: ScheduleDayInput[],
  actor: { id: string; role: 'doctor' | 'manager' }
) {
  const doctor = await DoctorProfile.findById(doctorId);
  if (!doctor) {
    throw new ApiError(404, 'Doctor profile not found');
  }

  if (actor.role === 'doctor' && doctor.user.toString() !== actor.id) {
    throw new ApiError(403, 'Doctors may only update their own schedule');
  }

  const seenDays = new Set<number>();
  for (const day of schedules) {
    if (seenDays.has(day.dayOfWeek)) {
      throw new ApiError(400, `Duplicate schedule entry for day ${day.dayOfWeek}`);
    }
    seenDays.add(day.dayOfWeek);
    validateScheduleDay(day);
  }

  await Promise.all(
    schedules.map((day) =>
      DoctorSchedule.findOneAndUpdate(
        { doctor: doctor._id, dayOfWeek: day.dayOfWeek },
        {
          $set: {
            startTime: day.startTime,
            endTime: day.endTime,
            breakPeriods: day.breakPeriods || [],
            appointmentDurationMinutes: day.appointmentDurationMinutes,
            maxAppointmentsPerDay: day.maxAppointmentsPerDay ?? null,
            isActive: day.isActive,
          },
        },
        { upsert: true, new: true }
      )
    )
  );

  await createNotification({
    recipientId: doctor.user,
    type: 'schedule_updated',
    title: 'Clinic schedule updated',
    message: 'Your weekly outpatient consultation schedule has been updated.',
  });

  return DoctorSchedule.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean();
}
