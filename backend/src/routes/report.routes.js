import { Router } from "express";
import {
  exportAppointmentsCsv,
  getAppointmentsReport,
  getDashboardSummary
} from "../controllers/report.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
const router = Router();
router.use(authenticate);
router.get("/dashboard", getDashboardSummary);
router.get("/appointments", authorize("manager"), getAppointmentsReport);
router.get("/appointments/export", authorize("manager"), exportAppointmentsCsv);
var stdin_default = router;
export {
  stdin_default as default
};
