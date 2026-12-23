import { Router } from 'Express';
import {
  exportAppointmentsCsv,
  getAppointmentsReport,
  getDashboardSummary,
} from '../controllers/report.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/dashboard', getDashboardSummary);
router.get('/appointments', authorize('manager'), getAppointmentsReport);
router.get('/appointments/export', authorize('manager'), exportAppointmentsCsv);

export default router;
