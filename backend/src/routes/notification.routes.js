import { Router } from "express";
import {
  getNotifications,
  readAllNotifications,
  readNotification
} from "../controllers/notification.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
const router = Router();
router.use(authenticate);
router.get("/", getNotifications);
router.patch("/read-all", readAllNotifications);
router.patch("/:id/read", readNotification);
var stdin_default = router;
export {
  stdin_default as default
};
