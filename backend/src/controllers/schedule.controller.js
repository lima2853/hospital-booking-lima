import {
  getDoctorScheduleByDoctorId,
  getOwnDoctorSchedule,
  upsertDoctorSchedules
} from "../services/schedule.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
async function getMySchedule(req, res, next) {
  try {
    const result = await getOwnDoctorSchedule(req.user.id);
    sendSuccess(res, {
      statusCode: 200,
      message: "Doctor schedule retrieved",
      data: result
    });
  } catch (error) {
    next(error);
  }
}
async function getScheduleForDoctor(req, res, next) {
  try {
    const schedules = await getDoctorScheduleByDoctorId(String(req.params.doctorId));
    sendSuccess(res, {
      statusCode: 200,
      message: "Doctor schedule retrieved",
      data: { schedules }
    });
  } catch (error) {
    next(error);
  }
}
async function updateDoctorSchedule(req, res, next) {
  try {
    const schedules = await upsertDoctorSchedules(
      String(req.params.doctorId),
      req.body.schedules,
      {
        id: req.user.id,
        role: req.user.role === "manager" ? "manager" : "doctor"
      }
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Schedule updated successfully",
      data: { schedules }
    });
  } catch (error) {
    next(error);
  }
}
export {
  getMySchedule,
  getScheduleForDoctor,
  updateDoctorSchedule
};
