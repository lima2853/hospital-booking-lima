import bcrypt from "bcryptjs";
import { User } from "../models/User.model.js";
import { PatientProfile } from "../models/PatientProfile.model.js";
import { DoctorProfile } from "../models/DoctorProfile.model.js";
import { Appointment } from "../models/Appointment.model.js";
import { DoctorSchedule } from "../models/DoctorSchedule.model.js";
import { ApiError } from "../utils/ApiError.js";
import { getUserProfileById } from "./auth.service.js";
const BCRYPT_SALT_ROUNDS = 12;
async function updateOwnProfile(userId, role, input) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User account not found");
  }
  if (input.name) {
    user.name = input.name;
    await user.save();
  }
  if (role === "patient") {
    await PatientProfile.findOneAndUpdate(
      { user: user._id },
      {
        $set: {
          ...input.phone !== void 0 ? { phone: input.phone } : {},
          ...input.dateOfBirth !== void 0 ? { dateOfBirth: input.dateOfBirth } : {},
          ...input.gender !== void 0 ? { gender: input.gender } : {},
          ...input.address !== void 0 ? { address: input.address } : {}
        }
      },
      { upsert: true, new: true }
    );
  } else if (role === "doctor") {
    await DoctorProfile.findOneAndUpdate(
      { user: user._id },
      {
        $set: {
          ...input.bio !== void 0 ? { bio: input.bio } : {},
          ...input.qualifications !== void 0 ? { qualifications: input.qualifications } : {},
          ...input.yearsOfExperience !== void 0 ? { yearsOfExperience: input.yearsOfExperience } : {},
          ...input.availabilityStatus !== void 0 ? { availabilityStatus: input.availabilityStatus } : {}
        }
      },
      { new: true }
    );
  }
  return getUserProfileById(userId);
}
async function listPatientsForManager(options) {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 20));
  const query = { role: "patient" };
  if (options.search?.trim()) {
    const escaped = options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { email: { $regex: escaped, $options: "i" } }
    ];
  }
  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(query)
  ]);
  const userIds = users.map((u) => u._id);
  const [profiles, appointmentStats] = await Promise.all([
    PatientProfile.find({ user: { $in: userIds } }).lean(),
    Appointment.aggregate([
      { $match: { patient: { $in: userIds } } },
      { $group: { _id: "$patient", count: { $sum: 1 } } }
    ])
  ]);
  const profileByUser = new Map(profiles.map((p) => [p.user.toString(), p]));
  const countByUser = new Map(
    appointmentStats.map((item) => [
      item._id.toString(),
      item.count
    ])
  );
  const patients = users.map((u) => {
    const profile = profileByUser.get(u._id.toString());
    return {
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      accountStatus: u.accountStatus === "inactive" ? "inactive" : "active",
      createdAt: u.createdAt,
      phone: profile?.phone || "",
      gender: profile?.gender || "prefer_not_to_say",
      appointmentCount: countByUser.get(u._id.toString()) || 0
    };
  });
  return {
    patients,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  };
}
async function listDoctorsForManager(options) {
  const filter = {};
  if (options.specialty?.trim()) {
    filter.specialty = options.specialty.trim();
  }
  const profiles = await DoctorProfile.find(filter).populate({ path: "user", select: "name email accountStatus createdAt" }).sort({ createdAt: -1 }).lean();
  const searchLower = options.search?.trim().toLowerCase() || "";
  const filtered = profiles.filter((doc) => {
    const userObj = doc.user;
    if (!searchLower) return true;
    return (userObj?.name || "").toLowerCase().includes(searchLower) || (userObj?.email || "").toLowerCase().includes(searchLower) || doc.specialty.toLowerCase().includes(searchLower);
  });
  const doctorIds = filtered.map((d) => d._id);
  const schedules = await DoctorSchedule.find({ doctor: { $in: doctorIds } }).lean();
  const scheduleMap = /* @__PURE__ */ new Map();
  for (const s of schedules) {
    const key = s.doctor.toString();
    const arr = scheduleMap.get(key) || [];
    arr.push(s);
    scheduleMap.set(key, arr);
  }
  return filtered.map((doc) => {
    const userObj = doc.user;
    return {
      id: doc._id.toString(),
      userId: userObj?._id?.toString() || "",
      name: userObj?.name || "Physician",
      email: userObj?.email || "",
      specialty: doc.specialty,
      qualifications: doc.qualifications,
      yearsOfExperience: doc.yearsOfExperience,
      bio: doc.bio,
      consultationDurationMinutes: doc.consultationDurationMinutes,
      availabilityStatus: doc.availabilityStatus,
      accountStatus: doc.accountStatus === "inactive" ? "inactive" : "active",
      avatarUrl: doc.avatarUrl || "",
      schedules: (scheduleMap.get(doc._id.toString()) || []).sort(
        (a, b) => a.dayOfWeek - b.dayOfWeek
      )
    };
  });
}
async function createDoctorByManager(input) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, "An account with this email address already exists", [
      { field: "email", message: "Email is already registered" }
    ]);
  }
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: "doctor",
    accountStatus: "active"
  });
  const doctorProfile = await DoctorProfile.create({
    user: user._id,
    specialty: input.specialty,
    qualifications: input.qualifications,
    yearsOfExperience: input.yearsOfExperience,
    consultationDurationMinutes: input.consultationDurationMinutes,
    bio: input.bio || "",
    avatarUrl: input.avatarUrl || "",
    availabilityStatus: "available",
    accountStatus: "active"
  });
  const defaultDays = [1, 2, 3, 4, 5];
  await DoctorSchedule.insertMany(
    defaultDays.map((day) => ({
      doctor: doctorProfile._id,
      dayOfWeek: day,
      startTime: "09:00",
      endTime: "17:00",
      breakPeriods: [{ startTime: "12:30", endTime: "13:30" }],
      appointmentDurationMinutes: input.consultationDurationMinutes || 30,
      isActive: true
    }))
  );
  return {
    id: doctorProfile._id.toString(),
    userId: user._id.toString(),
    name: user.name,
    email: user.email,
    specialty: doctorProfile.specialty,
    qualifications: doctorProfile.qualifications,
    yearsOfExperience: doctorProfile.yearsOfExperience,
    consultationDurationMinutes: doctorProfile.consultationDurationMinutes,
    availabilityStatus: doctorProfile.availabilityStatus,
    accountStatus: doctorProfile.accountStatus
  };
}
async function updateDoctorByManager(doctorId, input) {
  const doctor = await DoctorProfile.findById(doctorId);
  if (!doctor) {
    throw new ApiError(404, "Doctor profile not found");
  }
  const user = await User.findById(doctor.user);
  if (!user) {
    throw new ApiError(404, "Associated user account not found");
  }
  if (input.name !== void 0) {
    user.name = input.name;
  }
  if (input.accountStatus !== void 0) {
    user.accountStatus = input.accountStatus;
    doctor.accountStatus = input.accountStatus;
  }
  await user.save();
  if (input.specialty !== void 0) doctor.specialty = input.specialty;
  if (input.qualifications !== void 0) doctor.qualifications = input.qualifications;
  if (input.yearsOfExperience !== void 0) doctor.yearsOfExperience = input.yearsOfExperience;
  if (input.consultationDurationMinutes !== void 0) {
    doctor.consultationDurationMinutes = input.consultationDurationMinutes;
  }
  if (input.bio !== void 0) doctor.bio = input.bio;
  if (input.availabilityStatus !== void 0) doctor.availabilityStatus = input.availabilityStatus;
  await doctor.save();
  return {
    id: doctor._id.toString(),
    userId: user._id.toString(),
    name: user.name,
    email: user.email,
    specialty: doctor.specialty,
    qualifications: doctor.qualifications,
    yearsOfExperience: doctor.yearsOfExperience,
    consultationDurationMinutes: doctor.consultationDurationMinutes,
    bio: doctor.bio,
    availabilityStatus: doctor.availabilityStatus,
    accountStatus: doctor.accountStatus
  };
}
export {
  createDoctorByManager,
  listDoctorsForManager,
  listPatientsForManager,
  updateDoctorByManager,
  updateOwnProfile
};
