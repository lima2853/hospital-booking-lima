import { Router } from 'Express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import doctorRoutes from './doctor.routes';
import scheduleRoutes from './schedule.routes';
import appointmentRoutes from './appointment.routes';
import notificationRoutes from './notification.routes';
import reportRoutes from './report.routes';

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
