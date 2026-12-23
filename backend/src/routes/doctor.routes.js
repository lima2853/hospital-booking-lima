import { Router } from "express";
import {
  getAvailableSlots,
  getDoctorById,
  getDoctors,
  getSpecialties
} from "../controllers/doctor.controller.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { availableSlotsQuerySchema } from "../validators/schedule.validator.js";
const router = Router();
router.get("/", getDoctors);
router.get("/specialties", getSpecialties);
router.get("/:doctorId", getDoctorById);
router.get(
  "/:doctorId/available-slots",
  validateRequest({ query: availableSlotsQuerySchema }),
  getAvailableSlots
);
var stdin_default = router;
export {
  stdin_default as default
};
