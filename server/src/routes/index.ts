import { Router } from 'express';
import healthRoutes from './health.routes.ts';
import authRoutes from './auth.routes.ts';

const v1Router = Router();

v1Router.use('/health', healthRoutes);
v1Router.use('/auth', authRoutes);

// Phase 2-6 routers will mount here:
// /users, /patients, /doctors, /schedules, /appointments, /notifications, /reports

export default v1Router;
