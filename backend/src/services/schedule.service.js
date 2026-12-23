import { Appointment } from "../models/Appointment.model.js";
import { DoctorProfile } from "../models/DoctorProfile.model.js";
import { DoctorSchedule } from "../models/DoctorSchedule.model.js";
import { ApiError } from "../utils/ApiError.js";
import { createNotification } from "./notification.service.js";
function timeToMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}
function minutesToTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
function getTodayDateString(now = /* @__PURE__ */ new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
function getDayOfWeekFromDateString(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return utcDate.getUTCDay();
}
async function listPublicDoctors(options) {
  const filter = { accountStatus: "active" };
  if (options.specialty?.trim() && options.specialty !== "all") {
    filter.specialty = options.specialty.trim();
  }
  if (options.availabilityStatus === "available" || options.availabilityStatus === "unavailable") {
    filter.availabilityStatus = options.availabilityStatus;
  }
  const doctors = await DoctorProfile.find(filter).populate({ path: "user", select: "name email accountStatus" }).sort({ specialty: 1, yearsOfExperience: -1 }).lean();
  const searchLower = options.search?.trim().toLowerCase() || "";
  const visible = doctors.filter((doc) => {
    const userObj = doc.user;
    if (!userObj || userObj.accountStatus !== "active") return false;
    if (!searchLower) return true;
    return (userObj.name || "").toLowerCase().includes(searchLower) || doc.specialty.toLowerCase().includes(searchLower) || doc.qualifications.toLowerCase().includes(searchLower);
  });
  const doctorIds = visible.map((d) => d._id);
  const schedules = await DoctorSchedule.find({
    doctor: { $in: doctorIds },
    isActive: true
  }).lean();
  const schedulesByDoctor = /* @__PURE__ */ new Map();
  for (const s of schedules) {
    const key = s.doctor.toString();
    const list = schedulesByDoctor.get(key) || [];
    list.push(s);
    schedulesByDoctor.set(key, list);
  }
  return visible.map((doc) => {
    const userObj = doc.user;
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
      avatarUrl: doc.avatarUrl || "",
      workingDays: (schedulesByDoctor.get(doc._id.toString()) || []).map((s) => s.dayOfWeek).sort((a, b) => a - b)
    };
  });
}
async function listDistinctSpecialties() {
  const specialties = await DoctorProfile.distinct("specialty", {
    accountStatus: "active"
  });
  return specialties.sort((a, b) => a.localeCompare(b));
}
async function getDoctorDetailsById(doctorId) {
  const doctor = await DoctorProfile.findById(doctorId).populate({ path: "user", select: "name email accountStatus" }).lean();
  if (!doctor) {
    throw new ApiError(404, "Doctor not found");
  }
  const userObj = doctor.user;
  const schedules = await DoctorSchedule.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean();
  return {
    id: doctor._id.toString(),
    userId: userObj?._id?.toString() || "",
    name: userObj?.name || "Physician",
    specialty: doctor.specialty,
    qualifications: doctor.qualifications,
    yearsOfExperience: doctor.yearsOfExperience,
    bio: doctor.bio,
    consultationDurationMinutes: doctor.consultationDurationMinutes,
    availabilityStatus: doctor.availabilityStatus,
    accountStatus: doctor.accountStatus,
    avatarUrl: doctor.avatarUrl || "",
    schedules
  };
}
async function computeAvailableSlotsForDoctor(doctorId, dateStr, now = /* @__PURE__ */ new Date()) {
  const todayStr = getTodayDateString(now);
  if (dateStr < todayStr) {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek: getDayOfWeekFromDateString(dateStr),
      slots: [],
      reason: "Cannot book appointments on past dates"
    };
  }
  const doctor = await DoctorProfile.findById(doctorId).lean();
  if (!doctor || doctor.accountStatus !== "active") {
    throw new ApiError(404, "Active doctor profile not found");
  }
  const dayOfWeek = getDayOfWeekFromDateString(dateStr);
  if (doctor.availabilityStatus !== "available") {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek,
      slots: [],
      reason: "Doctor is currently marked unavailable for new bookings"
    };
  }
  const schedule = await DoctorSchedule.findOne({
    doctor: doctor._id,
    dayOfWeek,
    isActive: true
  }).lean();
  if (!schedule) {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek,
      slots: [],
      reason: "Doctor does not hold clinic hours on this day"
    };
  }
  const existingBookings = await Appointment.find({
    doctor: doctor._id,
    appointmentDate: dateStr,
    status: { $in: ["Pending", "Approved"] }
  }).select("startTime endTime").lean();
  if (schedule.maxAppointmentsPerDay && existingBookings.length >= schedule.maxAppointmentsPerDay) {
    return {
      doctorId,
      date: dateStr,
      dayOfWeek,
      slots: [],
      reason: "Daily appointment limit reached for this clinic day"
    };
  }
  const bookedStartTimes = new Set(existingBookings.map((b) => b.startTime));
  const workStart = timeToMinutes(schedule.startTime);
  const workEnd = timeToMinutes(schedule.endTime);
  const duration = schedule.appointmentDurationMinutes;
  const currentMinutesNow = dateStr === todayStr ? now.getHours() * 60 + now.getMinutes() : -1;
  const breaks = (schedule.breakPeriods || []).map((b) => ({
    start: timeToMinutes(b.startTime),
    end: timeToMinutes(b.endTime)
  }));
  const slots = [];
  for (let cursor = workStart; cursor + duration <= workEnd; cursor += duration) {
    const slotEnd = cursor + duration;
    const startTime = minutesToTime(cursor);
    const endTime = minutesToTime(slotEnd);
    if (currentMinutesNow >= 0 && cursor <= currentMinutesNow) {
      continue;
    }
    const overlapsBreak = breaks.some(
      (br) => cursor < br.end && slotEnd > br.start
    );
    if (overlapsBreak) {
      continue;
    }
    if (bookedStartTimes.has(startTime)) {
      continue;
    }
    slots.push({
      startTime,
      endTime,
      available: true
    });
  }
  return {
    doctorId,
    date: dateStr,
    dayOfWeek,
    slots,
    ...slots.length === 0 ? { reason: "No open slots remain for this date" } : {}
  };
}
async function getDoctorScheduleByDoctorId(doctorId) {
  const doctor = await DoctorProfile.findById(doctorId).lean();
  if (!doctor) {
    throw new ApiError(404, "Doctor profile not found");
  }
  return DoctorSchedule.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean();
}
async function getOwnDoctorSchedule(userId) {
  const doctor = await DoctorProfile.findOne({ user: userId }).lean();
  if (!doctor) {
    throw new ApiError(404, "Doctor profile not found for this account");
  }
  const schedules = await DoctorSchedule.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean();
  return { doctorId: doctor._id.toString(), schedules };
}
function validateScheduleDay(day) {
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
      throw new ApiError(400, "Break end time must be after break start time");
    }
    if (bStart < start || bEnd > end) {
      throw new ApiError(
        400,
        "Break periods must fall inside working hours"
      );
    }
  }
}
async function upsertDoctorSchedules(doctorId, schedules, actor) {
  const doctor = await DoctorProfile.findById(doctorId);
  if (!doctor) {
    throw new ApiError(404, "Doctor profile not found");
  }
  if (actor.role === "doctor" && doctor.user.toString() !== actor.id) {
    throw new ApiError(403, "Doctors may only update their own schedule");
  }
  const seenDays = /* @__PURE__ */ new Set();
  for (const day of schedules) {
    if (seenDays.has(day.dayOfWeek)) {
      throw new ApiError(400, `Duplicate schedule entry for day ${day.dayOfWeek}`);
    }
    seenDays.add(day.dayOfWeek);
    validateScheduleDay(day);
  }
  await Promise.all(
    schedules.map(
      (day) => DoctorSchedule.findOneAndUpdate(
        { doctor: doctor._id, dayOfWeek: day.dayOfWeek },
        {
          $set: {
            startTime: day.startTime,
            endTime: day.endTime,
            breakPeriods: day.breakPeriods || [],
            appointmentDurationMinutes: day.appointmentDurationMinutes,
            maxAppointmentsPerDay: day.maxAppointmentsPerDay ?? null,
            isActive: day.isActive
          }
        },
        { upsert: true, new: true }
      )
    )
  );
  await createNotification({
    recipientId: doctor.user,
    type: "schedule_updated",
    title: "Clinic schedule updated",
    message: "Your weekly outpatient consultation schedule has been updated."
  });
  return DoctorSchedule.find({ doctor: doctor._id }).sort({ dayOfWeek: 1 }).lean();
}
export {
  computeAvailableSlotsForDoctor,
  getDayOfWeekFromDateString,
  getDoctorDetailsById,
  getDoctorScheduleByDoctorId,
  getOwnDoctorSchedule,
  getTodayDateString,
  listDistinctSpecialties,
  listPublicDoctors,
  minutesToTime,
  timeToMinutes,
  upsertDoctorSchedules
};
