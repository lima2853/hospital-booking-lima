import { Router } from 'express';
import healthRoutes from './health.routes.ts';
import authRoutes from './auth.routes.ts';
import userRoutes from './user.routes.ts';
import doctorRoutes from './doctor.routes.ts';
import scheduleRoutes from './schedule.routes.ts';
import appointmentRoutes from './appointment.routes.ts';
import notificationRoutes from './notification.routes.ts';
import reportRoutes from './report.routes.ts';

const v1Router = Router();

v1Router.use('/health', healthRoutes);
v1Router.use('/auth', authRoutes);
v1Router.use('/users', userRoutes);
v1Router.use('/doctors', doctorRoutes);
v1Router.use('/schedules', scheduleRoutes);
v1Router.use('/appointments', appointmentRoutes);
v1Router.use('/notifications', notificationRoutes);
v1Router.use('/reports', reportRoutes);

export default v1Router;
