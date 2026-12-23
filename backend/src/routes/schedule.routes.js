import { Router } from "express";
import {
  getMySchedule,
  getScheduleForDoctor,
  updateDoctorSchedule
} from "../controllers/schedule.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import { upsertDoctorScheduleSchema } from "../validators/schedule.validator.js";
const router = Router();
router.use(authenticate);
router.get("/me", authorize("doctor"), getMySchedule);
router.get("/doctor/:doctorId", getScheduleForDoctor);
router.put(
  "/doctor/:doctorId",
  authorize("doctor", "manager"),
  validateRequest({ body: upsertDoctorScheduleSchema }),
  updateDoctorSchedule
);
var stdin_default = router;
export {
  stdin_default as default
};
