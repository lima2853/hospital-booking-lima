import { Router } from 'express';
import {
  getAvailableSlots,
  getDoctorById,
  getDoctors,
  getSpecialties,
} from '../controllers/doctor.controller.ts';
import { validateRequest } from '../middleware/validate.middleware.ts';
import { availableSlotsQuerySchema } from '../validators/schedule.validator.ts';

const router = Router();

router.get('/', getDoctors);
router.get('/specialties', getSpecialties);
router.get('/:doctorId', getDoctorById);
router.get(
  '/:doctorId/available-slots',
  validateRequest({ query: availableSlotsQuerySchema }),
  getAvailableSlots
);

export default router;
