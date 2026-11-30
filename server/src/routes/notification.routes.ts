import { Router } from 'express';
import {
  getNotifications,
  readAllNotifications,
  readNotification,
} from '../controllers/notification.controller.ts';
import { authenticate } from '../middleware/auth.middleware.ts';

const router = Router();

router.use(authenticate);

router.get('/', getNotifications);
router.patch('/read-all', readAllNotifications);
router.patch('/:id/read', readNotification);

export default router;
