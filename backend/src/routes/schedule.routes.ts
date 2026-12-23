import { Router } from 'express';
import {
  getMySchedule,
  getScheduleForDoctor,
  updateDoctorSchedule,
} from '../controllers/schedule.controller.ts';
import { authenticate, authorize } from '../middleware/auth.middleware.ts';
import { validateRequest } from '../middleware/validate.middleware.ts';
import { upsertDoctorScheduleSchema } from '../validators/schedule.validator.ts';

const router = Router();

router.use(authenticate);

router.get('/me', authorize('doctor'), getMySchedule);
router.get('/doctor/:doctorId', getScheduleForDoctor);
router.put(
  '/doctor/:doctorId',
  authorize('doctor', 'manager'),
  validateRequest({ body: upsertDoctorScheduleSchema }),
  updateDoctorSchedule
);

export default router;
