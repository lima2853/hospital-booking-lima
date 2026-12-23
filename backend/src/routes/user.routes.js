import { Router } from "express";
import {
  createDoctor,
  getManagerDoctors,
  getManagerPatients,
  getOwnProfile,
  updateDoctor,
  updateProfile
} from "../controllers/user.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { validateRequest } from "../middleware/validate.middleware.js";
import {
  createDoctorSchema,
  updateDoctorByManagerSchema,
  updateProfileSchema
} from "../validators/user.validator.js";
const router = Router();
router.use(authenticate);
router.get("/profile", getOwnProfile);
router.patch("/profile", validateRequest({ body: updateProfileSchema }), updateProfile);
router.get("/patients", authorize("manager"), getManagerPatients);
router.get("/doctors", authorize("manager"), getManagerDoctors);
router.post(
  "/doctors",
  authorize("manager"),
  validateRequest({ body: createDoctorSchema }),
  createDoctor
);
router.patch(
  "/doctors/:doctorId",
  authorize("manager"),
  validateRequest({ body: updateDoctorByManagerSchema }),
  updateDoctor
);
var stdin_default = router;
export {
  stdin_default as default
};
