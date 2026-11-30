import { Router } from 'express';
import {
  exportAppointmentsCsv,
  getAppointmentsReport,
  getDashboardSummary,
} from '../controllers/report.controller.ts';
import { authenticate, authorize } from '../middleware/auth.middleware.ts';

const router = Router();

router.use(authenticate);

router.get('/dashboard', getDashboardSummary);
router.get('/appointments', authorize('manager'), getAppointmentsReport);
router.get('/appointments/export', authorize('manager'), exportAppointmentsCsv);

export default router;
