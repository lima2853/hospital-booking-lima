import { Router } from 'Express';
import {
  getMySchedule,
  getScheduleForDoctor,
  updateDoctorSchedule,
} from '../controllers/schedule.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { upsertDoctorScheduleSchema } from '../validators/schedule.validator';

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
