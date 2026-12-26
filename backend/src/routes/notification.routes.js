import { Router } from "express";
import {
  getNotifications,
  readAllNotifications,
  readNotification,
  triggerUpcomingReminders
} from "../controllers/notification.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
const router = Router();
router.use(authenticate);
router.get("/", getNotifications);
router.patch("/read-all", readAllNotifications);
router.patch("/:id/read", readNotification);
router.post("/send-reminders", authorize("manager"), triggerUpcomingReminders);
var stdin_default = router;
export {
  stdin_default as default
};
