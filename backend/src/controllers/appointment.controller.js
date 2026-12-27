import {
  approveAppointment,
  cancelAppointment,
  createAppointmentRequest,
  getAppointmentByIdForActor,
  listAppointmentsForActor,
  markAppointmentCompleted,
  markAppointmentNoShow,
  rejectAppointment,
  verifyAppointmentByReference
} from "../services/appointment.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";

async function createAppointment(req, res, next) {
  try {
    const appointment = await createAppointmentRequest(req.user.id, req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: "Appointment request submitted successfully",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
async function getAppointments(req, res, next) {
  try {
    const result = await listAppointmentsForActor(req.user, {
      status: typeof req.query.status === "string" ? req.query.status : void 0,
      doctorId: typeof req.query.doctorId === "string" ? req.query.doctorId : void 0,
      dateFrom: typeof req.query.dateFrom === "string" ? req.query.dateFrom : void 0,
      dateTo: typeof req.query.dateTo === "string" ? req.query.dateTo : void 0,
      search: typeof req.query.search === "string" ? req.query.search : void 0,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20
    });
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointments retrieved",
      data: { appointments: result.appointments },
      meta: result.meta
    });
  } catch (error) {
    next(error);
  }
}
async function verifyReference(req, res, next) {
  try {
    const appointment = await verifyAppointmentByReference(
      String(req.params.bookingReference),
      req.user
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Booking reference verified",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
async function getAppointmentById(req, res, next) {
  try {
    const appointment = await getAppointmentByIdForActor(
      String(req.params.id),
      req.user
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment details retrieved",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
async function approve(req, res, next) {
  try {
    const appointment = await approveAppointment(
      String(req.params.id),
      req.user,
      req.body?.note
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment approved",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
async function reject(req, res, next) {
  try {
    const appointment = await rejectAppointment(
      String(req.params.id),
      req.user,
      req.body?.rejectionReason
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment rejected",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
async function cancel(req, res, next) {
  try {
    const appointment = await cancelAppointment(
      String(req.params.id),
      req.user,
      req.body?.reason
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment cancelled",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
async function complete(req, res, next) {
  try {
    const appointment = await markAppointmentCompleted(
      String(req.params.id),
      req.user
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment marked as completed",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
async function noShow(req, res, next) {
  try {
    const appointment = await markAppointmentNoShow(
      String(req.params.id),
      req.user
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment marked as no-show",
      data: { appointment }
    });
  } catch (error) {
    next(error);
  }
}
export {
  approve,
  cancel,
  complete,
  createAppointment,
  getAppointmentById,
  getAppointments,
  noShow,
  reject,
  verifyReference
};
