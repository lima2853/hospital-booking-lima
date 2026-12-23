import {
  computeAvailableSlotsForDoctor,
  getDoctorDetailsById,
  listDistinctSpecialties,
  listPublicDoctors
} from "../services/schedule.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
async function getDoctors(req, res, next) {
  try {
    const doctors = await listPublicDoctors({
      search: typeof req.query.search === "string" ? req.query.search : void 0,
      specialty: typeof req.query.specialty === "string" ? req.query.specialty : void 0,
      availabilityStatus: typeof req.query.availabilityStatus === "string" ? req.query.availabilityStatus : void 0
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
async function getSpecialties(_req, res, next) {
  try {
    const specialties = await listDistinctSpecialties();
    sendSuccess(res, {
      statusCode: 200,
      message: "Specialties retrieved",
      data: { specialties }
    });
  } catch (error) {
    next(error);
  }
}
async function getDoctorById(req, res, next) {
  try {
    const doctor = await getDoctorDetailsById(String(req.params.doctorId));
    sendSuccess(res, {
      statusCode: 200,
      message: "Doctor profile retrieved",
      data: { doctor }
    });
  } catch (error) {
    next(error);
  }
}
async function getAvailableSlots(req, res, next) {
  try {
    const result = await computeAvailableSlotsForDoctor(
      String(req.params.doctorId),
      String(req.query.date)
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Available appointment slots computed",
      data: result
    });
  } catch (error) {
    next(error);
  }
}
export {
  getAvailableSlots,
  getDoctorById,
  getDoctors,
  getSpecialties
};
