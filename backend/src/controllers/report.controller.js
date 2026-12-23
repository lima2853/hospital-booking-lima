import {
  generateAppointmentReport,
  generateAppointmentsCsv,
  getDashboardSummaryForActor
} from "../services/report.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
async function getDashboardSummary(req, res, next) {
  try {
    const dashboard = await getDashboardSummaryForActor(req.user);
    sendSuccess(res, {
      statusCode: 200,
      message: "Dashboard metrics retrieved",
      data: dashboard
    });
  } catch (error) {
    next(error);
  }
}
async function getAppointmentsReport(req, res, next) {
  try {
    const report = await generateAppointmentReport({
      dateFrom: typeof req.query.dateFrom === "string" ? req.query.dateFrom : void 0,
      dateTo: typeof req.query.dateTo === "string" ? req.query.dateTo : void 0,
      doctorId: typeof req.query.doctorId === "string" ? req.query.doctorId : void 0,
      status: typeof req.query.status === "string" ? req.query.status : void 0
    });
    sendSuccess(res, {
      statusCode: 200,
      message: "Appointment report generated",
      data: report
    });
  } catch (error) {
    next(error);
  }
}
async function exportAppointmentsCsv(req, res, next) {
  try {
    const csv = await generateAppointmentsCsv({
      dateFrom: typeof req.query.dateFrom === "string" ? req.query.dateFrom : void 0,
      dateTo: typeof req.query.dateTo === "string" ? req.query.dateTo : void 0,
      doctorId: typeof req.query.doctorId === "string" ? req.query.doctorId : void 0,
      status: typeof req.query.status === "string" ? req.query.status : void 0
    });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="teranga-appointments-report.csv"`
    );
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
}
export {
  exportAppointmentsCsv,
  getAppointmentsReport,
  getDashboardSummary
};
