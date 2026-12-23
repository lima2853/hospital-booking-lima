import { getUserProfileById } from "../services/auth.service.js";
import {
  createDoctorByManager,
  listDoctorsForManager,
  listPatientsForManager,
  updateDoctorByManager,
  updateOwnProfile
} from "../services/user.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
async function getOwnProfile(req, res, next) {
  try {
    const user = await getUserProfileById(req.user.id);
    sendSuccess(res, {
      statusCode: 200,
      message: "Profile retrieved",
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}
async function updateProfile(req, res, next) {
  try {
    const user = await updateOwnProfile(req.user.id, req.user.role, req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: "Profile updated successfully",
      data: { user }
    });
  } catch (error) {
    next(error);
  }
}
async function getManagerPatients(req, res, next) {
  try {
    const result = await listPatientsForManager({
      search: typeof req.query.search === "string" ? req.query.search : void 0,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20
    });
    sendSuccess(res, {
      statusCode: 200,
      message: "Patients retrieved",
      data: { patients: result.patients },
      meta: result.meta
    });
  } catch (error) {
    next(error);
  }
}
async function getManagerDoctors(req, res, next) {
  try {
    const doctors = await listDoctorsForManager({
      search: typeof req.query.search === "string" ? req.query.search : void 0,
      specialty: typeof req.query.specialty === "string" ? req.query.specialty : void 0
    });
    sendSuccess(res, {
      statusCode: 200,
      message: "Doctors retrieved",
      data: { doctors }
    });
  } catch (error) {
    next(error);
  }
}
async function createDoctor(req, res, next) {
  try {
    const doctor = await createDoctorByManager(req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: "Doctor account and default schedule created",
      data: { doctor }
    });
  } catch (error) {
    next(error);
  }
}
async function updateDoctor(req, res, next) {
  try {
    const doctor = await updateDoctorByManager(String(req.params.doctorId), req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: "Doctor profile updated",
      data: { doctor }
    });
  } catch (error) {
    next(error);
  }
}
export {
  createDoctor,
  getManagerDoctors,
  getManagerPatients,
  getOwnProfile,
  updateDoctor,
  updateProfile
};
