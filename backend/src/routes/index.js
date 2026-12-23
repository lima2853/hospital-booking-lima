import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import doctorRoutes from "./doctor.routes.js";
import scheduleRoutes from "./schedule.routes.js";
import appointmentRoutes from "./appointment.routes.js";
import notificationRoutes from "./notification.routes.js";
import reportRoutes from "./report.routes.js";
const v1Router = Router();
v1Router.use("/health", healthRoutes);
v1Router.use("/auth", authRoutes);
v1Router.use("/users", userRoutes);
v1Router.use("/doctors", doctorRoutes);
v1Router.use("/schedules", scheduleRoutes);
v1Router.use("/appointments", appointmentRoutes);
v1Router.use("/notifications", notificationRoutes);
v1Router.use("/reports", reportRoutes);
var stdin_default = v1Router;
export {
  stdin_default as default
};
