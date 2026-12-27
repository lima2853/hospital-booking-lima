//the route handles the http request//
import { Router } from "express";
import {
  approve,
  cancel,
  complete,
  createAppointment,
  getAppointmentById,
  getAppointments,
  noShow,
  reject,
  verifyReference
} from "../controllers/appointment.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import {
  approveAppointmentSchema,
  cancelAppointmentSchema,
  createAppointmentSchema,
  rejectAppointmentSchema
} from "../validators/appointment.validator.js";
const router = Router();
router.use(authenticate);
router.post(
  "/",
  authorize("patient"),
  validateRequest({ body: createAppointmentSchema }),
  createAppointment
);
router.get("/", getAppointments);
router.get(
  "/verify/:bookingReference",
  authorize("doctor", "manager"),
  verifyReference
);
router.get("/:id", getAppointmentById);
router.patch(
  "/:id/approve",
  authorize("doctor", "manager"),
  validateRequest({ body: approveAppointmentSchema }),
  approve
);
router.patch(
  "/:id/reject",
  authorize("doctor", "manager"),
  validateRequest({ body: rejectAppointmentSchema }),
  reject
);
router.patch(
  "/:id/cancel",
  validateRequest({ body: cancelAppointmentSchema }),
  cancel
);
router.patch("/:id/complete", authorize("doctor", "manager"), complete);
router.patch("/:id/no-show", authorize("doctor", "manager"), noShow);
var stdin_default = router;
export {
  stdin_default as default
};
